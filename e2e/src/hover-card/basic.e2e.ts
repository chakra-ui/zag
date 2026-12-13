import { HoverCardModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"

// the basic example's controls
const OPEN_DELAY = 700
const CLOSE_DELAY = 300
/** Enough to flush the tracker's coalescing animation frame */
const FRAME = 32
/** The example's exit keyframes, which keep the node visible until they finish */
const EXIT_ANIMATION = 200

interface Line {
  x: number
  y: number
  width: number
  height: number
}

let I: HoverCardModel

// Time runs on `page.clock`, so the open and close delays are deterministic instead of races
function advance(page: Page, ms: number) {
  return page.clock.runFor(ms)
}

async function hoverTrigger(page: Page) {
  await I.hoverTrigger()
  await advance(page, OPEN_DELAY)
}

/** Hovers and leaves before the open delay ends */
async function hoverTriggerBriefly(page: Page) {
  await I.hoverTrigger()
  await advance(page, FRAME)
}

async function focusTrigger(page: Page) {
  await I.focusTrigger()
  await advance(page, OPEN_DELAY)
}

async function blurTrigger(page: Page) {
  await page.locator("[data-hover-card-trigger]").evaluate((el) => (el as HTMLElement).blur())
  await advance(page, FRAME)
}

async function hoverContent(page: Page) {
  await I.hoverContent()
  await advance(page, FRAME)
}

async function hoverTestText(page: Page) {
  await page.getByText("Test text").hover()
  await advance(page, FRAME)
}

/** A pointer press well clear of the trigger, to establish pointer modality */
async function pressAway(page: Page) {
  await page.mouse.move(600, 600)
  await page.mouse.down()
  await page.mouse.up()
  await advance(page, FRAME)
}

/**
 * Holds still for longer than the close delay. Advanced in two ticks: the exit animation only starts once the close
 * lands, and a frozen clock would never finish an animation that began during the first tick
 */
async function waitOutCloseDelay(page: Page) {
  await advance(page, CLOSE_DELAY * 2)
  await advance(page, EXIT_ANIMATION)
}

// Safe area: the corridor between the trigger and the content, which the pointer must be able to cross

async function boxes() {
  const [trigger, content] = await Promise.all([I.grabTriggerBox(), I.grabContentBox()])
  if (!trigger || !content) throw new Error("hover card is not open")
  return { trigger, content }
}

/** Stops between the trigger and the content, offset sideways so the path is diagonal */
async function moveIntoCorridor(page: Page, offsetX = -25) {
  const { trigger, content } = await boxes()
  const x = trigger.x + trigger.width / 2 + offsetX
  const y = trigger.y + trigger.height + (content.y - (trigger.y + trigger.height)) / 2
  await page.mouse.move(x, y, { steps: 5 })
  await advance(page, FRAME)
}

async function moveOntoContent(page: Page) {
  const { content } = await boxes()
  await page.mouse.move(content.x + content.width / 2, content.y + 10, { steps: 5 })
  await advance(page, FRAME)
}

async function jumpOntoContent(page: Page) {
  const { content } = await boxes()
  await page.mouse.move(content.x + content.width / 2, content.y + 10)
  await advance(page, FRAME)
}

/** Moves away from the content, which must leave the safe area */
async function moveAwayFromContent(page: Page) {
  const trigger = await I.grabTriggerBox()
  if (!trigger) throw new Error("no trigger")
  await page.mouse.move(trigger.x + trigger.width / 2, Math.max(2, trigger.y - 40), { steps: 5 })
  await advance(page, FRAME)
}

/**
 * Somewhere the pointer has no relationship with either element. Measured off the trigger and kept well below it:
 * `mouse.move` interpolates, so a path across the page could drag the pointer through the card
 */
async function moveClearOfCard(page: Page, x = 40) {
  const trigger = await I.grabTriggerBox()
  if (!trigger) throw new Error("no trigger")
  await page.mouse.move(x, trigger.y + 420, { steps: 3 })
  await advance(page, FRAME)
}

async function moveAway(page: Page) {
  await page.mouse.move(5, 600, { steps: 10 })
  await advance(page, FRAME)
}

/** Below every line, so leaving crosses nothing */
async function moveClearOfParagraph(page: Page) {
  await page.mouse.move(5, 600, { steps: 4 })
  await advance(page, FRAME)
}

async function pressOutside(page: Page) {
  await I.seeContent()
  await advance(page, FRAME)
  await page.mouse.move(400, 30)
  await page.mouse.down()
  await page.mouse.up()
  await advance(page, FRAME)
}

// The controlled example records every `onOpenChange` it receives
function seeOpenChangeLog(page: Page, expected: string) {
  return expect(page.getByTestId("reason-log")).toHaveText(expected)
}

async function clickOpenButton(page: Page) {
  await page.getByRole("button", { name: "Open", exact: true }).click()
  await advance(page, FRAME)
}

async function removeTrigger(page: Page) {
  await page
    .locator("[data-hover-card-trigger]")
    .first()
    .evaluate((el) => el.remove())
  await advance(page, FRAME)
}

async function switchTabAndBack(page: Page) {
  await page.locator("[data-hover-card-trigger]").evaluate((el) => {
    ;(el as HTMLElement).blur()
    window.dispatchEvent(new FocusEvent("blur"))
    window.dispatchEvent(new FocusEvent("focus"))
  })
  const cdp = await page.context().newCDPSession(page)
  const { root } = await cdp.send("DOM.getDocument")
  const { nodeId } = await cdp.send("DOM.querySelector", { nodeId: root.nodeId, selector: "[data-hover-card-trigger]" })
  await cdp.send("DOM.focus", { nodeId })
  await advance(page, OPEN_DELAY)
}

// Inline anchoring, for a trigger that wraps across lines

function grabLines(page: Page, testId: string): Promise<Line[]> {
  return page
    .getByTestId(testId)
    .evaluate((el) =>
      Array.from(el.getClientRects()).map((r) => ({ x: r.x, y: r.y, width: r.width, height: r.height })),
    )
}

async function hoverLine(page: Page, index: number) {
  const lines = await grabLines(page, "wrapped-trigger")
  const line = lines[index]
  if (!line) throw new Error(`trigger has no line ${index}`)
  await page.mouse.move(line.x + line.width / 2, line.y + line.height / 2, { steps: 8 })
  await advance(page, OPEN_DELAY)
  return line
}

/** By keyboard: a click leaves the pointer where the card was, which is over the first trigger once it moves */
async function switchTrigger(page: Page) {
  await page.getByTestId("switch-trigger").press("Enter")
  await expect(page.getByTestId("wrapped-trigger-2")).toHaveAttribute("data-current")
  await advance(page, FRAME)
}

async function seeCardAnchoredTo(line: Line) {
  const box = await I.grabPositionerBox()
  if (!box) throw new Error("hover card is not open")
  // Centred on the hovered line, not on the union
  expect(box.y).toBeGreaterThanOrEqual(line.y + line.height)
  expect(box.y).toBeLessThan(line.y + line.height + 40)
  expect(Math.abs(box.x + box.width / 2 - (line.x + line.width / 2))).toBeLessThan(40)
}

async function dontSeeCardAnchoredTo(line: Line) {
  const box = await I.grabPositionerBox()
  if (!box) throw new Error("hover card is not open")
  expect(Math.abs(box.y - (line.y + line.height))).toBeGreaterThan(40)
}

// Nested popups, found by the example's test ids

async function hoverTestId(page: Page, id: string, options: { end?: boolean } = {}) {
  const box = await page.getByTestId(id).boundingBox()
  if (!box) throw new Error(`${id} is not visible`)
  const x = options.end ? box.x + box.width - 10 : box.x + box.width / 2
  await page.mouse.move(x, box.y + box.height / 2, { steps: 10 })
  await advance(page, FRAME)
}

async function pressTestId(page: Page, id: string) {
  await hoverTestId(page, id)
  await page.mouse.down()
  await page.mouse.up()
  await advance(page, FRAME)
}

test.describe("hover card", () => {
  test.beforeEach(async ({ page, ui }) => {
    I = new HoverCardModel({ page })
    await ui.installClock()
    await page.goto("/hover-card/basic")
  })

  test("should have no accessibility violations", async () => {
    await I.checkAccessibility()
  })

  test("content should be hidden by default", async () => {
    await I.dontSeeContent()
  })

  test("should open on hover", async ({ page }) => {
    await hoverTrigger(page)
    await I.seeContent()
  })

  test("should close when the pointer leaves the trigger", async ({ page }) => {
    await hoverTrigger(page)
    await I.seeContent()
    await I.unhoverTrigger()
    await advance(page, FRAME)
    await waitOutCloseDelay(page)
    await I.dontSeeContent()
  })

  test("should have no accessibility violations in the content", async ({ page }) => {
    await hoverTrigger(page)
    await I.seeContent()
    await I.checkAccessibility()
  })

  test("should open on focus", async ({ page }) => {
    await focusTrigger(page)
    await I.seeContent()
  })

  test("should not open when focus follows a pointer interaction", async ({ page }) => {
    // e.g. a dialog restoring focus to the trigger. The pointer never touches it, and nothing
    // about the interaction says the user wants a preview.
    await pressAway(page)
    await focusTrigger(page)
    await I.dontSeeContent()
  })

  test("should close on blur", async ({ page }) => {
    await focusTrigger(page)
    await I.seeContent()

    await blurTrigger(page)
    await waitOutCloseDelay(page)
    await I.dontSeeContent()
  })

  test("[keyboard] should close when tabbing away from the trigger", async ({ page }) => {
    await page.locator("main").click()
    await I.pressKey("Tab")
    await advance(page, OPEN_DELAY)
    await I.seeContent()

    await I.pressKey("Tab")
    await waitOutCloseDelay(page)
    await I.dontSeeContent()
  })

  test("should stay open on blur when the pointer opened it", async ({ page }) => {
    await hoverTrigger(page)
    await I.seeContent()

    await focusTrigger(page)
    await I.seeContent()

    await blurTrigger(page)
    await I.seeContent()

    await hoverTestText(page)
    await waitOutCloseDelay(page)
    await I.dontSeeContent()
  })

  test("should stay open when moving from the trigger to the content", async ({ page }) => {
    await hoverTrigger(page)
    await I.seeContent()

    await hoverContent(page)
    await I.seeContent()
  })

  test("should stay open when moving from the content back to the trigger", async ({ page }) => {
    await hoverTrigger(page)
    await I.seeContent()

    await hoverContent(page)
    await I.seeContent()

    await hoverTrigger(page)
    await I.seeContent()
  })

  test.describe("inside a dialog", () => {
    test("should open on hover, and not on the dialog's own focus", async ({ page }) => {
      await page.goto("/hover-card/hovercard-in-dialog")
      await page.getByTestId("trigger-1").click()
      await advance(page, OPEN_DELAY)

      // The dialog traps focus onto the trigger, but the dialog was opened by pointer, so that
      // focus carries no intent to preview.
      await I.dontSeeContent()

      await hoverTrigger(page)
      await I.seeContent()
    })
  })

  test.describe("open change reason", () => {
    test.beforeEach(async ({ page }) => {
      await page.goto("/hover-card/controlled")
    })

    test("should report the pointer opening and leaving", async ({ page }) => {
      await hoverTrigger(page)
      await moveClearOfCard(page)
      await waitOutCloseDelay(page)
      await seeOpenChangeLog(page, "open:trigger-hover close:trigger-hover")
    })

    test("should report an outside press", async ({ page }) => {
      await hoverTrigger(page)
      await pressOutside(page)
      await waitOutCloseDelay(page)
      await seeOpenChangeLog(page, "open:trigger-hover close:interact-outside")
    })

    test("should report focus and blur", async ({ page }) => {
      await focusTrigger(page)
      await blurTrigger(page)
      await waitOutCloseDelay(page)
      await seeOpenChangeLog(page, "open:trigger-focus close:trigger-blur")
    })

    test("should tell escape apart from an outside press", async ({ page }) => {
      await focusTrigger(page)
      await I.pressKey("Escape")
      await waitOutCloseDelay(page)
      await seeOpenChangeLog(page, "open:trigger-focus close:escape-key")
    })

    test("should stay silent when the warmup is cancelled", async ({ page }) => {
      // The card never opened, so there is no close to report.
      await hoverTriggerBriefly(page)
      await moveClearOfCard(page)
      await waitOutCloseDelay(page)
      await seeOpenChangeLog(page, "")
    })
  })

  test.describe("safe area", () => {
    test("should stay open while the pointer travels diagonally to the content", async ({ page }) => {
      await hoverTrigger(page)
      await I.seeContent()

      await moveIntoCorridor(page)
      await waitOutCloseDelay(page)
      await I.seeContent()

      await moveOntoContent(page)
      await I.seeContent()
    })

    test("should close when the pointer leaves the safe area", async ({ page }) => {
      await hoverTrigger(page)
      await I.seeContent()

      await moveAwayFromContent(page)
      await waitOutCloseDelay(page)
      await I.dontSeeContent()
    })

    test("should cancel the close when the pointer returns to the corridor", async ({ page }) => {
      await hoverTrigger(page)
      await I.seeContent()

      // leave, then come back into the corridor before the close delay elapses
      await moveAwayFromContent(page)
      await moveIntoCorridor(page, -20)

      await waitOutCloseDelay(page)
      await I.seeContent()
    })

    test("should anchor to the line the pointer is on, not the union of every line", async ({ page }) => {
      // Two triggers share the card
      I = new HoverCardModel({ locator: page.locator("main") })
      await page.goto("/hover-card/inline")

      const lines = await grabLines(page, "wrapped-trigger")
      expect(lines.length).toBeGreaterThan(2)

      const first = await hoverLine(page, 0)
      await I.seeContent()
      await seeCardAnchoredTo(first)

      await moveClearOfParagraph(page)
      await waitOutCloseDelay(page)
      await I.dontSeeContent()

      const last = await hoverLine(page, lines.length - 1)
      await I.seeContent()
      await seeCardAnchoredTo(last)
    })

    test("should track the pointer across lines while warming up", async ({ page }) => {
      I = new HoverCardModel({ locator: page.locator("main") })
      await page.goto("/hover-card/inline")

      const lines = await grabLines(page, "wrapped-trigger")
      const first = lines[0]
      const last = lines[lines.length - 1]

      await page.mouse.move(first.x + first.width / 2, first.y + first.height / 2, { steps: 4 })
      await page.mouse.move(last.x + last.width / 2, last.y + last.height / 2, { steps: 4 })
      await advance(page, OPEN_DELAY)

      await I.seeContent()
      await seeCardAnchoredTo(last)
    })

    test("should not carry one trigger's line over to another", async ({ page }) => {
      I = new HoverCardModel({ locator: page.locator("main") })
      await page.goto("/hover-card/inline")

      const first = await hoverLine(page, 0)
      await I.seeContent()
      await seeCardAnchoredTo(first)

      // Switched by button, so the pointer never reaches B.
      const otherLines = await grabLines(page, "wrapped-trigger-2")
      await switchTrigger(page)

      await I.seeContent()
      await seeCardAnchoredTo(otherLines[otherLines.length - 1])
      await dontSeeCardAnchoredTo(otherLines[0])
    })

    test("should not close a default-open card until the pointer engages with it", async ({ page }) => {
      await page.goto("/hover-card/default-open")
      await I.seeContent()

      // the pointer has never been on the trigger or the content, so wandering the page has no
      // relationship with this card
      await moveClearOfCard(page, 40)
      await moveClearOfCard(page, 700)
      await waitOutCloseDelay(page)
      await I.seeContent()

      await moveOntoContent(page)
      await moveClearOfCard(page, 40)
      await waitOutCloseDelay(page)
      await I.seeContent()

      await hoverTriggerBriefly(page)
      await moveClearOfCard(page, 40)
      await waitOutCloseDelay(page)
      await I.dontSeeContent()
    })

    test("should keep a card opened elsewhere open when the pointer passes over it", async ({ page }) => {
      await page.goto("/hover-card/controlled")
      await clickOpenButton(page)
      await I.seeContent()

      await jumpOntoContent(page)
      await moveClearOfCard(page, 40)
      await waitOutCloseDelay(page)
      await I.seeContent()
    })
  })

  test.describe("window focus", () => {
    test("should not reopen when focus returns to the trigger with the window", async ({ page }) => {
      await focusTrigger(page)
      await I.seeContent()

      await switchTabAndBack(page)
      await I.dontSeeContent()
    })
  })

  test.describe("nested popups", () => {
    test.beforeEach(async ({ page }) => {
      await page.goto("/hover-card/nested")
      await hoverTestId(page, "parent-trigger")
      await advance(page, OPEN_DELAY)
      await hoverTestId(page, "parent-content")
    })

    test("should keep the card open while the pointer is in a card opened from it", async ({ page }) => {
      await hoverTestId(page, "child-trigger")
      await advance(page, OPEN_DELAY)
      await hoverTestId(page, "child-content", { end: true })
      await waitOutCloseDelay(page)
      await expect(page.getByTestId("parent-content")).toBeVisible()
      await expect(page.getByTestId("child-content")).toBeVisible()

      await moveAway(page)
      await waitOutCloseDelay(page)
      await expect(page.getByTestId("parent-content")).not.toBeVisible()
      await expect(page.getByTestId("child-content")).not.toBeVisible()
    })

    test("should keep the card open once a menu is opened from it", async ({ page }) => {
      await pressTestId(page, "menu-trigger")
      await expect(page.getByTestId("menu-content")).toBeVisible()

      await moveAway(page)
      await waitOutCloseDelay(page)
      await expect(page.getByTestId("parent-content")).toBeVisible()
      await expect(page.getByTestId("menu-content")).toBeVisible()

      // Several hover cards on this page, so the key goes to the page
      await page.keyboard.press("Escape")
      await expect(page.getByTestId("menu-content")).not.toBeVisible()
      await expect(page.getByTestId("parent-content")).toBeVisible()
    })
  })

  test("should close when the trigger is removed", async ({ page }) => {
    await page.goto("/hover-card/controlled")
    await clickOpenButton(page)
    await I.seeContent()

    await removeTrigger(page)
    await I.dontSeeContent()
  })

  test.describe("instant", () => {
    test.beforeEach(async ({ page }) => {
      // Several triggers share the card
      I = new HoverCardModel({ locator: page.locator("main") })
      await page.goto("/hover-card/multiple-trigger")
    })

    test("should skip the animation when focus opens it or escape closes it", async ({ page }) => {
      await I.focusTrigger({ value: "1" })
      await advance(page, OPEN_DELAY)
      await I.seeContentIsInstant("focus")

      await I.pressKey("Escape")
      await I.seeContentIsInstant("dismiss")
    })

    test("should animate when the pointer opens it", async ({ page }) => {
      await I.hoverTrigger({ value: "1" })
      await advance(page, OPEN_DELAY)
      await I.dontSeeContentIsInstant()
    })
  })
})
