import { test, type CDPSession, type Locator, type Page } from "@playwright/test"
import { resolveOptions } from "../config"
import { finishAnimations, runInPage, type InPageQuery } from "../in-page"
import { axeRunOptions, loadAxe, toViolations } from "../axe"
import { AmbiguousMatchError, formatRootFilter, serializeRootFilter } from "../text"
import type {
  AccessibilityOptions,
  ClickOptions,
  DispatchPointerOptions,
  DragOntoOptions,
  DragOptions,
  FlickOptions,
  Driver,
  ElementSnapshot,
  InteractionType,
  MovePointerOptions,
  RightClickOptions,
  RootFilter,
  Target,
  TouchDragOptions,
  TestingOptions,
  WheelOptions,
} from "../types"

const query = (locator: Locator, request: InPageQuery) => locator.evaluateAll(runInPage, request)

const serialize = async (locator: Locator) => (await query(locator, { op: "serialize" })) as ElementSnapshot[]

export type RootLocator = Locator | (() => Promise<Locator>)

export interface FindRootOptions {
  /** Where to look: the page, or a locator (itself included) */
  scope: Page | Locator
  /** Selector of the element a model is rooted at, like the select's root part */
  anchor: string
  filter: RootFilter
}

/** Finds the one root that matches the filter, among the elements matching `anchor` */
export function findRoot({ scope, anchor, filter }: FindRootOptions): () => Promise<Locator> {
  return async () => {
    const page = "goto" in scope ? scope : scope.page()
    const candidates =
      "goto" in scope ? scope.locator(anchor) : scope.locator(anchor).or(scope.and(page.locator(anchor)))
    const matches = (await query(candidates, { op: "matchRoots", filter: serializeRootFilter(filter) })) as number[]
    if (matches.length > 1) {
      const all = await serialize(candidates)
      throw new AmbiguousMatchError(
        formatRootFilter(filter),
        matches.map((index) => all[index].name || all[index].text),
      )
    }
    if (matches.length === 1) return candidates.nth(matches[0])
    // Nothing rendered yet: without a filter, stay lazy so actions and reads wait for the root
    const hasFilter = filter.testId != null || filter.label != null || filter.text != null
    if (!hasFilter) return candidates.first()
    // An unmatched filter resolves to nothing, so actions wait and assertions fail with "not found"
    return page.locator("zag-testing-no-match")
  }
}

const KEYS: Record<string, string> = { " ": "Space" }

// Playwright's own `expect` default, used when the config doesn't set one
const PLAYWRIGHT_EXPECT_TIMEOUT = 5000

function expectTimeout() {
  try {
    return (test.info().project as { expect?: { timeout?: number } }).expect?.timeout ?? PLAYWRIGHT_EXPECT_TIMEOUT
  } catch {
    return PLAYWRIGHT_EXPECT_TIMEOUT
  }
}

/** Time between a flick's moves, in ms */
const FLICK_MOVE_DURATION = 16

/** Drives a page through Playwright with real input */
export class PlaywrightDriver implements Driver {
  private readonly getRoot: () => Promise<Locator>
  private cdp: Promise<CDPSession> | undefined

  constructor(
    root: RootLocator,
    private readonly modelOptions: TestingOptions = {},
  ) {
    this.getRoot = typeof root === "function" ? root : async () => root
  }

  get options(): Driver["options"] {
    return resolveOptions(this.modelOptions, { timeout: expectTimeout() })
  }

  private async page() {
    return (await this.getRoot()).page()
  }

  async locate(target: Target): Promise<Locator> {
    const { locate } = target
    if (locate.kind === "root") return this.getRoot()

    if (locate.kind === "firstOf") {
      for (const candidate of locate.targets) {
        const match = await this.locate(candidate)
        if ((await match.count()) > 0) return match
      }
      return (await this.page()).locator("zag-testing-no-match")
    }

    const from = await this.locate(locate.from)
    const page = from.page()
    let locator: Locator

    if (locate.kind === "closest") {
      // Ancestors come in document order, so the nearest match is the last
      return from.first().locator("xpath=ancestor::*").and(page.locator(locate.css)).last()
    }

    if (locate.kind === "document") return page.locator(locate.css)

    if (locate.kind === "sameId") {
      const [id] = await from.evaluateAll(
        (els, attr) => els.slice(0, 1).map((el) => el.getAttribute(attr)),
        locate.fromAttr,
      )
      if (id == null) return page.locator("zag-testing-no-match")
      return page.locator(`[${locate.attr}="${id.replace(/["\\]/g, "\\$&")}"]`)
    }

    if (locate.kind === "controlled") {
      const [ids] = await from.evaluateAll((els) => els.slice(0, 1).map((el) => el.getAttribute("aria-controls") ?? ""))
      const selectors = (ids ?? "")
        .split(/\s+/)
        .filter(Boolean)
        .map((id) => `[id="${id.replace(/"/g, '\\"')}"]`)
      if (selectors.length === 0) return page.locator("zag-testing-no-match")
      locator = page.locator(selectors.join(", ")).and(page.locator(locate.css))
    } else {
      locator = from.first().locator(locate.css)
      if (locate.self) locator = from.first().and(page.locator(locate.css)).or(locator)
    }

    if (locate.kind === "find" && locate.text != null) {
      const matches = (await query(locator, { op: "pickByText", match: locate.text })) as number[]
      if (matches.length > 1) {
        const all = await serialize(locator)
        throw new AmbiguousMatchError(
          target.name,
          matches.map((index) => all[index].text),
        )
      }
      return matches.length === 0 ? page.locator("zag-testing-no-match") : locator.nth(matches[0])
    }
    return locator
  }

  async snapshot(target: Target) {
    return serialize(await this.locate(target))
  }

  async click(target: Target, options: ClickOptions & { interactionType: InteractionType }) {
    const locator = (await this.locate(target)).first()
    const { timeout } = this.options
    const force = !!options.force
    if (options.position) {
      // Playwright's own `position` counts from the padding box; ours, like `getBoundingClientRect`, from the border box
      await locator.scrollIntoViewIfNeeded({ timeout })
      const box = await locator.boundingBox({ timeout })
      if (!box) throw new Error(`${target.name} has no box`)
      const page = await this.page()
      const x = box.x + options.position.x
      const y = box.y + options.position.y
      const modifiers = options.modifiers ?? []
      for (const key of modifiers) await page.keyboard.down(key)
      if (options.interactionType === "touch") await page.touchscreen.tap(x, y)
      else await page.mouse.click(x, y, options.delay ? { delay: options.delay } : {})
      for (const key of modifiers) await page.keyboard.up(key)
      return
    }
    // an empty `modifiers` releases keys the test holds
    const modifiers = options.modifiers ? { modifiers: options.modifiers } : {}
    if (options.interactionType === "touch") await locator.tap({ timeout, force, ...modifiers })
    else await locator.click({ timeout, force, ...modifiers, ...(options.delay ? { delay: options.delay } : {}) })
  }

  async doubleClick(target: Target) {
    await (await this.locate(target)).first().dblclick({ timeout: this.options.timeout })
  }

  async box(target: Target) {
    return (await this.locate(target)).first().boundingBox({ timeout: this.options.timeout })
  }

  async drag(target: Target, { from, to, steps = 1, release = true }: DragOptions) {
    const box = await this.box(target)
    if (!box) throw new Error(`${target.name} has no box`)
    const { mouse } = await this.page()
    await mouse.move(box.x + from.x, box.y + from.y)
    await mouse.down()
    await mouse.move(box.x + to.x, box.y + to.y, { steps })
    if (release) await mouse.up()
  }

  async touchDrag(target: Target, { from, to, steps = 1 }: TouchDragOptions) {
    const box = await this.box(target)
    if (!box) throw new Error(`${target.name} has no box`)

    const cdp = await this.cdpSession()
    const start = { x: box.x + from.x, y: box.y + from.y }
    await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [start] })

    for (let i = 1; i <= steps; i++) {
      await this.wait(16)
      const x = start.x + ((to.x - from.x) * i) / steps
      const y = start.y + ((to.y - from.y) * i) / steps
      await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x, y }] })
    }

    await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] })
  }

  // Sets the time of each event: `page.mouse` can't, and on a busy page its delays read as resting before release
  async flick(target: Target, { from, to }: FlickOptions) {
    const box = await this.box(target)
    if (!box) throw new Error(`${target.name} has no box`)
    const cdp = await this.cdpSession()
    const button = "left"
    const start = { x: box.x + from.x, y: box.y + from.y }
    const middle = { x: box.x + (from.x + to.x) / 2, y: box.y + (from.y + to.y) / 2 }
    const end = { x: box.x + to.x, y: box.y + to.y }
    await cdp.send("Input.dispatchMouseEvent", { type: "mouseMoved", ...start })
    await cdp.send("Input.dispatchMouseEvent", { type: "mousePressed", ...start, button, buttons: 1, clickCount: 1 })

    const timestamp = Date.now() / 1000
    await cdp.send("Input.dispatchMouseEvent", { type: "mouseMoved", ...middle, button, buttons: 1, timestamp })
    const next = { ...end, button, timestamp: timestamp + FLICK_MOVE_DURATION / 1000 } as const
    await cdp.send("Input.dispatchMouseEvent", { type: "mouseMoved", ...next, buttons: 1 })
    await cdp.send("Input.dispatchMouseEvent", { type: "mouseReleased", ...next, clickCount: 1 })
  }

  async waitForAnimations(target: Target) {
    const locator = (await this.locate(target)).first()
    await locator.evaluate(finishAnimations, undefined, { timeout: this.options.timeout })
  }

  async dragOnto(target: Target, destination: Target, { steps = 1, release = true }: DragOntoOptions = {}) {
    const box = await this.box(target)
    if (!box) throw new Error(`${target.name} has no box`)
    const { mouse } = await this.page()
    await mouse.move(box.x + box.width / 2, box.y + box.height / 2)
    await mouse.down()
    const locator = (await this.locate(destination)).first()
    await locator.waitFor({ state: "visible", timeout: this.options.timeout })
    const to = await locator.boundingBox({ timeout: this.options.timeout })
    if (!to) throw new Error(`${destination.name} has no box`)
    await mouse.move(to.x + to.width / 2, to.y + to.height / 2, { steps })
    if (release) await mouse.up()
  }

  async movePointerTo(target: Target, { position }: MovePointerOptions = {}) {
    const box = await this.box(target)
    if (!box) throw new Error(`${target.name} has no box`)
    const { x, y } = position ?? { x: box.width / 2, y: box.height / 2 }
    await (await this.page()).mouse.move(box.x + x, box.y + y)
  }

  async pressPointer() {
    await (await this.page()).mouse.down()
  }

  async releasePointer() {
    await (await this.page()).mouse.up()
  }

  async wheel(target: Target, { deltaX = 0, deltaY = 0 }: WheelOptions) {
    const box = await this.box(target)
    if (!box) throw new Error(`${target.name} has no box`)
    const { mouse } = await this.page()
    await mouse.move(box.x + box.width / 2, box.y + box.height / 2)
    await mouse.wheel(deltaX, deltaY)
  }

  async focus(target: Target) {
    await (await this.locate(target)).first().focus({ timeout: this.options.timeout })
  }

  async hover(target: Target) {
    await (await this.locate(target)).first().hover({ timeout: this.options.timeout })
  }

  async unhover(target: Target) {
    const box = await this.box(target)
    if (!box) throw new Error(`${target.name} has no box`)
    const page = await this.page()
    const { width, height } = page.viewportSize() ?? { width: 0, height: 0 }
    // farthest corner, clear of popup content
    const x = box.x + box.width / 2 < width / 2 ? width - 1 : 0
    const y = box.y + box.height / 2 < height / 2 ? height - 1 : 0
    await page.mouse.move(x, y)
  }

  async press(key: string, target?: Target) {
    const name = KEYS[key] ?? key
    if (target) await (await this.locate(target)).first().press(name, { timeout: this.options.timeout })
    else await (await this.page()).keyboard.press(name)
  }

  async type(text: string, target?: Target) {
    if (target) await (await this.locate(target)).first().pressSequentially(text, { timeout: this.options.timeout })
    else await (await this.page()).keyboard.type(text)
  }

  async paste(text: string) {
    const page = await this.page()
    await page.context().grantPermissions(["clipboard-read", "clipboard-write"])
    await page.evaluate((value) => navigator.clipboard.writeText(value), text)
    await page.keyboard.press("ControlOrMeta+v")
  }

  // Input that Playwright doesn't have goes through Chromium's protocol
  private cdpSession() {
    this.cdp ??= this.page().then((page) => page.context().newCDPSession(page))
    return this.cdp
  }

  async setComposition(text: string) {
    const cdp = await this.cdpSession()
    await cdp.send("Input.imeSetComposition", { text, selectionStart: text.length, selectionEnd: text.length })
  }

  async commitComposition(text: string) {
    const cdp = await this.cdpSession()
    await cdp.send("Input.insertText", { text })
  }

  async fill(target: Target, value: string) {
    await (await this.locate(target)).first().fill(value, { timeout: this.options.timeout })
  }

  async selectOption(target: Target, value: string) {
    await (await this.locate(target)).first().selectOption(value, { timeout: this.options.timeout })
  }

  async resetForm(target: Target) {
    const form = (await this.locate(target)).first()
    await form.evaluate((el) => (el as HTMLFormElement).reset(), undefined, { timeout: this.options.timeout })
  }

  async blur(target: Target) {
    await (await this.locate(target)).first().blur({ timeout: this.options.timeout })
  }

  async rightClick(target: Target, { position }: RightClickOptions = {}) {
    const locator = (await this.locate(target)).first()
    const { timeout } = this.options
    if (!position) {
      await locator.click({ timeout, button: "right" })
      return
    }
    // Counted from the border box, like `click`'s position
    await locator.scrollIntoViewIfNeeded({ timeout })
    const box = await locator.boundingBox({ timeout })
    if (!box) throw new Error(`${target.name} has no box`)
    await (await this.page()).mouse.click(box.x + position.x, box.y + position.y, { button: "right" })
  }

  async dispatchPointer(target: Target, { type, pointerType, position }: DispatchPointerOptions) {
    const locator = (await this.locate(target)).first()
    const box = await locator.boundingBox({ timeout: this.options.timeout })
    if (!box) throw new Error(`${target.name} has no box`)
    const point = position ?? { x: box.width / 2, y: box.height / 2 }
    await locator.dispatchEvent(type, {
      pointerType,
      pointerId: 2,
      isPrimary: true,
      bubbles: true,
      clientX: box.x + point.x,
      clientY: box.y + point.y,
    })
  }

  async pointerOutside() {
    await (await this.page()).mouse.click(1, 1)
  }

  async wait(ms: number) {
    await (await this.page()).waitForTimeout(ms)
  }

  async settle() {}

  async checkAccessibility(targets: Target[], options: AccessibilityOptions) {
    const page = await this.page()
    const locators = await Promise.all(targets.map((target) => this.locate(target)))
    const handles = (await Promise.all(locators.map((locator) => locator.elementHandles()))).flat()
    if (handles.length === 0) return []

    if (!(await page.evaluate(() => "axe" in window))) {
      const axe = await loadAxe()
      await page.addScriptTag({ content: axe.source })
    }

    const violations = await page.evaluate(
      ([elements, runOptions]) =>
        (window as any).axe.run({ include: elements }, runOptions).then((result: any) => result.violations),
      [handles, axeRunOptions(options)] as const,
    )
    await Promise.all(handles.map((handle) => handle.dispose()))
    return toViolations(violations)
  }

  async findInPage(targets: Target[]) {
    const page = await this.page()
    const handles = await Promise.all(
      targets.map(async (target) => {
        const handle = await (await this.locate(target)).first().elementHandle({ timeout: this.options.timeout })
        if (!handle) throw new Error(`${target.name} not found`)
        return handle
      }),
    )
    await page.evaluate(async (elements) => {
      // Effects attach their listeners on the frame after the machine starts
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
      for (const el of elements) {
        el.dispatchEvent(new Event("beforematch"))
        el.removeAttribute("hidden")
      }
    }, handles)
    await Promise.all(handles.map((handle) => handle.dispose()))
  }
}
