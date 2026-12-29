import { expect, test, type Locator, type Page } from "@playwright/test"
import { clickControls, clickViz, repeat, retry } from "./_utils"

/**
 * Page-level helpers for our example pages, the `ui` fixture: text on the page, buttons outside any component, the
 * console, the caret. Component behavior belongs in the `@zag-js/testing` models instead.
 */
export class Ui {
  constructor(
    readonly page: Page,
    private readonly consoleMessages: string[],
  ) {}

  // Boxed, so a failure points at the test line instead of this file
  private step<T>(title: string, run: () => Promise<T>) {
    return test.step(title, run, { box: true })
  }

  liveRegion(level: "polite" | "assertive" = "polite") {
    return this.page.locator(`[data-live-announcer][aria-live=${level}]`)
  }

  clickViz() {
    return this.step(title("clickViz"), async () => clickViz(this.page))
  }

  clickControls() {
    return this.step(title("clickControls"), async () => clickControls(this.page))
  }

  /** Clicks a button by its accessible name, like the example's "Reset" button */
  clickButton(name: string, options?: { modifiers?: Array<"Alt" | "Control" | "Meta" | "Shift"> }) {
    return this.step(title("clickButton", name, options), async () =>
      this.page.getByRole("button", { name }).first().click(options),
    )
  }

  /** Clicks the element with this text */
  click(text: string) {
    return this.step(title("click", text), async () => this.page.getByText(text).click())
  }

  rightClick(selector: string) {
    return this.step(title("rightClick", selector), async () => this.page.locator(selector).click({ button: "right" }))
  }

  pressKeyDown(key: string, times = 1) {
    return this.step(title("pressKeyDown", key, times), async () => repeat(times, () => this.page.keyboard.down(key)))
  }

  pressKeyUp(key: string, times = 1) {
    return this.step(title("pressKeyUp", key, times), async () => repeat(times, () => this.page.keyboard.up(key)))
  }

  /** Checks what was copied. Chromium only, and needs the `clipboard-read` permission */
  seeClipboardText(text: string) {
    return this.step(title("seeClipboardText", text), async () =>
      expect.poll(() => this.page.evaluate(() => navigator.clipboard.readText())).toBe(text),
    )
  }

  /** Unlike `hover`, fires `pointermove` along the way */
  movePointerTo(selector: string, steps = 1) {
    return this.step(title("movePointerTo", selector, steps), async () => {
      const box = await this.page.locator(selector).boundingBox()
      if (!box) throw new Error(`Cannot move pointer to ${selector}`)
      await this.page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps })
    })
  }

  moveCursorTo(position: { x: number; y: number }) {
    return this.step(title("moveCursorTo", position), async () => this.page.mouse.move(position.x, position.y))
  }

  mouseup() {
    return this.step(title("mouseup"), async () => {
      await this.page.mouse.up()
    })
  }

  attachFile(selector: string, path: string) {
    return this.step(title("attachFile", selector, path), async () => this.page.setInputFiles(selector, path))
  }

  resizeWindow(size: { width: number; height: number }) {
    return this.step(title("resizeWindow", size), async () => this.page.setViewportSize(size))
  }

  watchScroll() {
    return this.step(title("watchScroll"), async () =>
      this.page.evaluate(() => {
        ;(window as any).__scrolled = false
        document.addEventListener("scroll", () => ((window as any).__scrolled = true), { capture: true, once: true })
      }),
    )
  }

  /** Nothing on the page scrolled since `watchScroll` */
  dontSeeScroll() {
    return this.step(title("dontSeeScroll"), async () => {
      await this.page.waitForTimeout(200)
      expect(await this.page.evaluate(() => (window as any).__scrolled)).toBe(false)
    })
  }

  wait(ms: number) {
    return this.step(title("wait", ms), async () => this.page.waitForTimeout(ms))
  }

  // Caret and selection in the focused field

  seeCaretAt(position: number) {
    return this.step(title("seeCaretAt", position), async () => {
      const getCaret = () =>
        this.page.evaluate(() => {
          const el = document.activeElement
          try {
            return (el as any).selectionStart
          } catch {
            return -1
          }
        })
      await expect.poll(getCaret).toBe(position)
    })
  }

  moveCaretTo(start: number) {
    return this.step(title("moveCaretTo", start), async () => {
      return this.page.evaluate(
        ({ start }) => {
          const el = document.activeElement
          if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) el.setSelectionRange(start, start)
        },
        { start },
      )
    })
  }

  selectPartialText(text: string) {
    return this.step(title("selectPartialText", text), async () => {
      await this.page.evaluate(async (text) => {
        const el = document.activeElement
        if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) {
          const start = el.value.indexOf(text)
          if (start !== -1) el.setSelectionRange(start, start + text.length)
        }
      }, text)
    })
  }

  seeSelectedText(text: string) {
    return this.step(title("seeSelectedText", text), async () => {
      await retry(async () => {
        const selectedText = await this.page.evaluate(() => {
          const el = document.activeElement
          if (el instanceof HTMLInputElement) return el.value.substring(el.selectionStart || 0, el.selectionEnd || 0)
          return ""
        })
        expect(selectedText).toBe(text)
      })
    })
  }

  // Text and attributes on the page

  see(text: string, context?: string) {
    return this.step(title("see", text, context), async () => {
      const locator = context ? this.page.locator(context).getByText(text) : this.page.getByText(text)
      return expect(locator).toBeVisible()
    })
  }

  dontSee(text: string, context?: string) {
    return this.step(title("dontSee", text, context), async () => {
      const locator = context ? this.page.locator(context).getByText(text) : this.page.getByText(text)
      return expect(locator).not.toBeVisible()
    })
  }

  seeTextValue(selector: string, value: string) {
    return this.step(title("seeTextValue", selector, value), async () =>
      expect(this.page.locator(selector)).toHaveText(value),
    )
  }

  /** `name` without the `data-` prefix. Without a value, checks the attribute is present */
  seeDataAttr(locator: Locator, name: string, value = "") {
    return this.step(title("seeDataAttr", locator, name, value), async () =>
      expect(locator).toHaveAttribute(`data-${name}`, value),
    )
  }

  /** `name` without the `data-` prefix. Without a value, checks the attribute is absent */
  dontSeeDataAttr(locator: Locator, name: string, value?: string) {
    return this.step(title("dontSeeDataAttr", locator, name, value), async () => {
      if (value == null) return expect(locator).not.toHaveAttribute(`data-${name}`)
      return expect(locator).not.toHaveAttribute(`data-${name}`, value)
    })
  }

  seeElementIsFocused(testId: string) {
    return this.step(title("seeElementIsFocused", testId), async () =>
      expect(this.page.getByTestId(testId)).toBeFocused(),
    )
  }

  /** Focus is on the element and nothing deferred moves it away */
  seeElementStaysFocused(testId: string) {
    return this.step(title("seeElementStaysFocused", testId), async () => {
      await this.seeElementIsFocused(testId)
      await this.afterNextPaint()
      await this.seeElementIsFocused(testId)
    })
  }

  /** The field shows the value and nothing deferred overwrites it */
  seeKeepsValue(locator: Locator, value: string) {
    return this.step(title("seeKeepsValue", locator, value), async () => {
      await expect(locator).toHaveValue(value)
      await this.afterNextPaint()
      await expect(locator).toHaveValue(value)
    })
  }

  afterNextPaint() {
    return this.step(title("afterNextPaint"), async () => {
      return this.page.evaluate(
        () => new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))),
      )
    })
  }

  // Console, captured from the moment the page opened

  seeInConsole(text: string, timeout = 5000) {
    return this.step(title("seeInConsole", text, timeout), async () =>
      expect.poll(() => this.consoleMessages.some((message) => message.includes(text)), { timeout }).toBeTruthy(),
    )
  }

  dontSeeInConsole(text: string, timeout = 500) {
    return this.step(title("dontSeeInConsole", text, timeout), async () =>
      expect.poll(() => this.consoleMessages.some((message) => message.includes(text)), { timeout }).toBeFalsy(),
    )
  }

  clearConsoleMessages() {
    this.consoleMessages.length = 0
  }

  // Time and motion

  /** Waits until every animation on the element and inside it has finished, or on the whole page */
  waitForAnimations(locator?: Locator) {
    return this.step(title("waitForAnimations", locator), async () => {
      const target = locator ?? this.page.locator("html")
      await target.first().evaluate(async (el) => {
        const animations = el.getAnimations({ subtree: true })
        await Promise.all(animations.map((animation) => animation.finished.catch(() => {})))
      })
    })
  }

  /** Fakes timers from here on, so `advanceTime` controls delays like hover intent and toast durations */
  installClock() {
    return this.step(title("installClock"), async () => this.page.clock.install())
  }

  /** Stops time from flowing on its own, so only `advanceTime` moves it. Call after `page.goto` */
  pauseClock() {
    return this.step(title("pauseClock"), async () => {
      // ahead of the clock, which keeps running until paused
      const now = await this.page.evaluate(() => Date.now())
      await this.page.clock.pauseAt(now + 1000)
    })
  }

  /** Runs timers due in the next `ms`, without waiting in real time. Call `installClock` before `page.goto` */
  advanceTime(ms: number) {
    return this.step(title("advanceTime", ms), async () => this.page.clock.runFor(ms))
  }

  /** Emulates `prefers-reduced-motion: reduce`, for code that reads it */
  reduceMotion() {
    return this.step(title("reduceMotion"), async () => this.page.emulateMedia({ reducedMotion: "reduce" }))
  }
}

// Locators print their selector; trailing undefined options are left out
function title(name: string, ...args: unknown[]) {
  const shown = args.filter((value) => value !== undefined)
  const format = (value: unknown) =>
    typeof value === "object" && value !== null && "page" in value ? String(value) : JSON.stringify(value)
  return `ui.${name}(${shown.map(format).join(", ")})`
}
