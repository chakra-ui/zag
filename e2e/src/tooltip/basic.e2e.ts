import { TooltipModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"

// machine defaults
const OPEN_DELAY = 400
const CLOSE_DELAY = 150
const SKIP_DELAY_WINDOW = 400
/** Enough to flush the safe area tracker's coalescing animation frame */
const FRAME = 32
/** The example's exit keyframes, which keep the node visible until they finish */
const EXIT_ANIMATION = 200

// Time is driven through `page.clock`, so the open and close delays are deterministic instead of races
const advance = (page: Page, ms: number) => page.clock.runFor(ms)

/**
 * Holds still for longer than the close delay. Advanced in two ticks: the exit animation only starts once the close
 * lands, and a frozen clock would never finish an animation that began during the first tick.
 */
async function waitOutCloseDelay(page: Page) {
  await advance(page, CLOSE_DELAY * 4)
  await advance(page, EXIT_ANIMATION)
}

async function hoverOutside(page: Page) {
  await page.mouse.move(0, 0)
  await advance(page, FRAME)
}

/** Puts focus just before the trigger. Where Tab goes after a click on the page differs between browsers */
async function focusBefore(tip: TooltipModel) {
  await tip.focusTrigger()
  await tip.pressKey("Shift+Tab")
}

/** Moves within the trigger without leaving it */
async function moveWithinTrigger(page: Page, name: string) {
  await page.getByRole("button", { name }).hover({ position: { x: 4, y: 4 } })
  await advance(page, FRAME)
}

const pointerdownTrigger = (page: Page, name: string) =>
  page.getByRole("button", { name }).dispatchEvent("pointerdown", { button: 0 })

let tip1: TooltipModel
let tip2: TooltipModel

test.describe("tooltip", () => {
  test.beforeEach(async ({ page }) => {
    tip1 = new TooltipModel({ page, text: "Hover me" })
    tip2 = new TooltipModel({ page, text: "Over me" })
    await page.clock.install()
    await page.goto("/tooltip/basic")
  })

  test("should open tooltip on hover interaction", async ({ page }) => {
    await tip1.hoverTrigger()
    await advance(page, OPEN_DELAY)
    await tip1.seeContent()
    await tip1.unhoverTrigger()
    await advance(page, FRAME)
    await waitOutCloseDelay(page)
    await tip1.dontSeeContent()
  })

  test("content is hoverable by default", async ({ page }) => {
    await tip1.hoverTrigger()
    await advance(page, OPEN_DELAY)
    await tip1.seeContent()

    const content = await page.getByRole("tooltip").boundingBox()
    await page.mouse.move(content!.x + content!.width / 2, content!.y + 10, { steps: 5 })
    await advance(page, FRAME)
    await waitOutCloseDelay(page)
    await tip1.seeContent()
  })

  test("should show only one tooltip at a time", async ({ page }) => {
    await tip1.hoverTrigger()
    await advance(page, OPEN_DELAY)
    await tip2.hoverTrigger()
    await advance(page, FRAME)
    await tip1.dontSeeContent()
    await tip2.seeContent()
  })

  test("should work with focus/blur", async ({ page }) => {
    await focusBefore(tip1)
    await tip1.pressKey("Tab")

    await tip1.seeContent()

    await tip1.clickOutside()
    await waitOutCloseDelay(page)
    await tip1.dontSeeContent()
  })

  test("should work with focus/blur for multiple tooltips", async ({ page }) => {
    await focusBefore(tip1)
    await tip1.pressKey("Tab")

    await tip1.seeContent()

    await tip1.pressKey("Tab")
    await tip2.seeTriggerIsFocused()

    await waitOutCloseDelay(page)
    await tip1.dontSeeContent()
    await tip2.seeContent()
  })

  test("closes on pointerdown", async ({ page }) => {
    await tip1.hoverTrigger()
    await advance(page, OPEN_DELAY)

    await tip1.seeContent()

    await pointerdownTrigger(page, "Hover me")
    await waitOutCloseDelay(page)
    await tip1.dontSeeContent()
  })

  test("should not open after a click during the open delay", async ({ page }) => {
    await tip1.hoverTrigger()
    await advance(page, FRAME)
    await tip1.clickTrigger()
    await advance(page, FRAME)

    await moveWithinTrigger(page, "Hover me")
    await advance(page, OPEN_DELAY * 2)
    await tip1.dontSeeContent()

    await hoverOutside(page)
    await tip1.hoverTrigger()
    await advance(page, OPEN_DELAY)
    await tip1.seeContent()
  })

  test("should not open after a pointerdown during the open delay", async ({ page }) => {
    await tip1.hoverTrigger()
    await advance(page, FRAME)
    await pointerdownTrigger(page, "Hover me")

    await moveWithinTrigger(page, "Hover me")
    await advance(page, OPEN_DELAY * 2)
    await tip1.dontSeeContent()
  })

  test("should skip the open delay shortly after another tooltip closes", async ({ page }) => {
    // The mocked clock still runs in real time, so a plain `seeContent` would wait out the delay
    const tip2WithoutDelay = new TooltipModel({ page, text: "Over me", timeout: OPEN_DELAY / 2 })

    await tip1.hoverTrigger()
    await advance(page, OPEN_DELAY)
    await tip1.seeContent()

    await hoverOutside(page)
    await advance(page, CLOSE_DELAY)
    await advance(page, CLOSE_DELAY)

    await tip2.hoverTrigger()
    await advance(page, FRAME)
    await tip2WithoutDelay.seeContent()
  })

  test("should wait for the open delay once the skip window has passed", async ({ page }) => {
    await tip1.hoverTrigger()
    await advance(page, OPEN_DELAY)
    await tip1.seeContent()

    await hoverOutside(page)
    await advance(page, CLOSE_DELAY + SKIP_DELAY_WINDOW * 2)

    await tip2.hoverTrigger()
    await advance(page, FRAME)
    await tip2.dontSeeContent()

    await advance(page, OPEN_DELAY)
    await tip2.seeContent()
  })

  test("closes on esc press", async ({ page }) => {
    await focusBefore(tip1)
    await tip1.pressKey("Tab")

    await tip1.seeContent()

    await tip1.pressKey("Escape")
    await waitOutCloseDelay(page)
    await tip1.dontSeeContent()
  })

  test("opened by focus, stays closed after esc until the pointer returns", async ({ page }) => {
    await focusBefore(tip1)
    await tip1.pressKey("Tab")
    await tip1.seeContent()

    await tip1.hoverTrigger()
    await advance(page, FRAME)
    await tip1.pressKey("Escape")
    await waitOutCloseDelay(page)
    await tip1.dontSeeContent()

    await moveWithinTrigger(page, "Hover me")
    await advance(page, OPEN_DELAY * 2)
    await tip1.dontSeeContent()

    await hoverOutside(page)
    await tip1.hoverTrigger()
    await advance(page, OPEN_DELAY)
    await tip1.seeContent()
  })

  test("opened by focus, stays closed after a click", async ({ page }) => {
    await focusBefore(tip1)
    await tip1.pressKey("Tab")
    await tip1.seeContent()

    await tip1.clickTrigger()
    await waitOutCloseDelay(page)
    await tip1.dontSeeContent()

    await moveWithinTrigger(page, "Hover me")
    await advance(page, OPEN_DELAY * 2)
    await tip1.dontSeeContent()
  })

  test("opened by focus, stays closed after focus leaves", async ({ page }) => {
    await focusBefore(tip1)
    await tip1.pressKey("Tab")
    await tip1.seeContent()

    await tip1.hoverTrigger()
    await advance(page, FRAME)
    await tip1.pressKey("Tab")
    await waitOutCloseDelay(page)
    await tip1.dontSeeContent()

    await moveWithinTrigger(page, "Hover me")
    await advance(page, OPEN_DELAY * 2)
    await tip1.dontSeeContent()
  })

  test("focused during the open delay, stays closed after esc", async ({ page }) => {
    await focusBefore(tip1)
    await page.clock.pauseAt(Date.now() + 60_000)
    await tip1.hoverTrigger()
    await tip1.pressKey("Tab")
    await tip1.seeContent()

    await tip1.pressKey("Escape")
    await waitOutCloseDelay(page)
    await tip1.dontSeeContent()

    await moveWithinTrigger(page, "Hover me")
    await advance(page, OPEN_DELAY * 2)
    await tip1.dontSeeContent()
  })

  test.describe("interactive", () => {
    let I: TooltipModel

    const trigger = (page: Page) => page.getByRole("button", { name: "Hover me" })
    const content = (page: Page) => page.getByRole("tooltip")

    async function boxes(page: Page) {
      const triggerBox = await trigger(page).boundingBox()
      const contentBox = await content(page).boundingBox()
      if (!triggerBox || !contentBox) throw new Error("tooltip is not open")
      return { trigger: triggerBox, content: contentBox }
    }

    /** Stops in the gutter between the trigger and the tooltip, offset sideways */
    async function moveIntoCorridor(page: Page, offsetX = -8) {
      const { trigger, content } = await boxes(page)
      const x = trigger.x + trigger.width / 2 + offsetX
      const y = trigger.y + trigger.height + (content.y - (trigger.y + trigger.height)) / 2
      await page.mouse.move(x, y, { steps: 5 })
      await advance(page, FRAME)
    }

    async function moveOntoContent(page: Page) {
      const { content } = await boxes(page)
      await page.mouse.move(content.x + content.width / 2, content.y + 10, { steps: 5 })
      await advance(page, FRAME)
    }

    /** Moves away from the tooltip, which must leave the safe area */
    async function moveAwayFromContent(page: Page) {
      const box = await trigger(page).boundingBox()
      if (!box) throw new Error("no trigger")
      await page.mouse.move(box.x + box.width / 2, Math.max(2, box.y - 40), { steps: 5 })
      await advance(page, FRAME)
    }

    async function hoverAndOpen(page: Page) {
      await I.hoverTrigger()
      await advance(page, OPEN_DELAY)
    }

    test.beforeEach(async ({ page }) => {
      I = new TooltipModel({ page })
      await page.goto("/tooltip/interactive")
    })

    test("content should be hoverable", async ({ page }) => {
      await hoverAndOpen(page)
      await I.seeContent()
      await expect(content(page)).toHaveCSS("pointer-events", "auto")
    })

    test("should stay open while the pointer travels to the content", async ({ page }) => {
      await hoverAndOpen(page)
      await I.seeContent()

      await moveIntoCorridor(page)
      await waitOutCloseDelay(page)
      await I.seeContent()

      await moveOntoContent(page)
      await I.seeContent()
    })

    test("should close when the pointer leaves the safe area", async ({ page }) => {
      await hoverAndOpen(page)
      await I.seeContent()

      await moveAwayFromContent(page)
      await waitOutCloseDelay(page)
      await I.dontSeeContent()
    })

    test("should close when hovering a sibling beside the trigger", async ({ page }) => {
      await hoverAndOpen(page)
      await I.seeContent()

      await page.getByText("Sibling text").hover()
      await advance(page, FRAME)
      await waitOutCloseDelay(page)
      await I.dontSeeContent()
    })

    test("should reopen on hover after closing", async ({ page }) => {
      await hoverAndOpen(page)
      await I.seeContent()

      await moveAwayFromContent(page)
      await waitOutCloseDelay(page)
      await I.dontSeeContent()

      await hoverAndOpen(page)
      await I.seeContent()
    })
  })
})

test.describe("tooltip / pointer", () => {
  let I: TooltipModel

  const center = async (page: Page, name: "trigger" | "content") => {
    const target = name === "trigger" ? page.getByRole("button", { name: "Hover me" }) : page.getByRole("tooltip")
    const box = (await target.boundingBox())!
    return { ...box, centerX: box.x + box.width / 2, centerY: box.y + box.height / 2 }
  }

  test.beforeEach(async ({ page }) => {
    I = new TooltipModel({ page, text: "Hover me" })
    await page.clock.install()
    await page.goto("/tooltip/basic")
  })

  test("opens again on the trigger after esc closed it from the content", async ({ page }) => {
    await I.hoverTrigger()
    await advance(page, OPEN_DELAY)
    await I.seeContent()

    const content = await center(page, "content")
    await page.mouse.move(content.centerX, content.centerY, { steps: 5 })
    await advance(page, FRAME)
    await I.pressKey("Escape")
    await waitOutCloseDelay(page)
    await I.dontSeeContent()

    await I.hoverTrigger()
    await advance(page, OPEN_DELAY)
    await I.seeContent()
  })

  test("stays open when the pointer leaves sideways on its way to the content", async ({ page }) => {
    await I.hoverTrigger()
    await advance(page, OPEN_DELAY)
    await I.seeContent()

    const trigger = await center(page, "trigger")
    const content = await center(page, "content")
    await page.mouse.move(trigger.x - 2, trigger.y + trigger.height - 4, { steps: 3 })
    await advance(page, FRAME)
    await page.mouse.move(content.x + 4, content.centerY, { steps: 3 })
    await waitOutCloseDelay(page)
    await I.seeContent()
  })

  test("opening on hover leaves focus where it was", async ({ page }) => {
    const other = new TooltipModel({ page, text: "Over me" })
    await other.focusTrigger()
    await I.hoverTrigger()
    await advance(page, OPEN_DELAY)
    await I.seeContent()
    await other.seeTriggerIsFocused()
  })
})

test.describe("tooltip / touch", () => {
  test.use({ hasTouch: true })

  test("a tap doesn't open it", async ({ page }) => {
    const I = new TooltipModel({ page, text: "Hover me", interactionType: "touch" })
    await page.clock.install()
    await page.goto("/tooltip/basic")

    await I.clickTrigger()
    await advance(page, OPEN_DELAY * 2)
    await I.dontSeeContent()
  })
})

test.describe("tooltip / close on click off", () => {
  let I: TooltipModel

  test.beforeEach(async ({ page, controls }) => {
    I = new TooltipModel({ page })
    await page.clock.install()
    await page.goto("/tooltip/disabled")
    await controls.bool("closeOnClick", false)
  })

  test("stays open when the trigger is pressed", async ({ page }) => {
    await I.hoverTrigger()
    await advance(page, OPEN_DELAY)
    await I.seeContent()

    await I.clickTrigger()
    await waitOutCloseDelay(page)
    await I.seeContent()
  })

  test("still opens when the trigger is pressed during the open delay", async ({ page }) => {
    await I.hoverTrigger()
    await I.clickTrigger()
    await advance(page, OPEN_DELAY)
    await I.seeContent()
  })
})

test.describe("tooltip / default open", () => {
  test("closes when the pointer leaves", async ({ page }) => {
    const I = new TooltipModel({ page, text: "Over me" })
    await page.clock.install()
    await page.goto("/tooltip/default-open")
    await I.seeContent()

    await I.hoverTrigger()
    await advance(page, FRAME)
    await hoverOutside(page)
    await waitOutCloseDelay(page)
    await I.dontSeeContent()
  })
})

test.describe("tooltip / controlled", () => {
  test("opened by focus, stays closed after esc until the pointer returns", async ({ page }) => {
    const I = new TooltipModel({ page })
    await page.clock.install()
    await page.goto("/tooltip/controlled")

    await page.getByRole("button", { name: "Close" }).focus()
    await I.pressKey("Tab")
    await I.seeContent()

    await I.hoverTrigger()
    await advance(page, FRAME)
    await I.pressKey("Escape")
    await I.dontSeeContent()

    await moveWithinTrigger(page, "Some tooltip")
    await advance(page, OPEN_DELAY * 2)
    await I.dontSeeContent()

    await hoverOutside(page)
    await I.hoverTrigger()
    await advance(page, OPEN_DELAY)
    await I.seeContent()
  })
})

test.describe("tooltip / aria-label", () => {
  let I: TooltipModel

  test.beforeEach(async ({ page }) => {
    I = new TooltipModel({ page })
    await page.clock.install()
    await page.goto("/tooltip/aria-label")
  })

  test("should describe the trigger with the aria-label", async ({ page }) => {
    await focusBefore(I)
    await I.pressKey("Tab")

    await I.seeContent()
    await I.seeTriggerIsDescribed()
    await expect(page.getByRole("button", { name: "Save" })).toHaveAccessibleDescription("Save the document")
  })
})

test.describe("tooltip / disabled", () => {
  let I: TooltipModel

  // toggle with the keyboard so the pointer stays on the trigger
  async function toggleDisabled(page: Page) {
    await page.getByTestId("disabled").focus()
    await page.keyboard.press("Space")
  }

  test.beforeEach(async ({ page }) => {
    I = new TooltipModel({ page })
    await page.clock.install()
    await page.goto("/tooltip/disabled")
  })

  test("should open on the first hover after being re-enabled", async ({ page }) => {
    await I.hoverTrigger()
    await advance(page, FRAME)
    await I.seeContent()

    await toggleDisabled(page)
    await I.dontSeeContent()

    await hoverOutside(page)
    await toggleDisabled(page)

    await I.hoverTrigger()
    await advance(page, FRAME)
    await I.seeContent()
  })

  test("should stay dismissed when disabled is toggled while hovering", async ({ page }) => {
    await I.hoverTrigger()
    await advance(page, FRAME)
    await I.seeContent()

    await I.pressKey("Escape")
    await I.dontSeeContent()

    await toggleDisabled(page)
    await toggleDisabled(page)

    // move within the trigger without leaving it, then skip past the open delay
    await page.getByRole("button", { name: "Hover me" }).hover({ position: { x: 4, y: 4 } })
    await advance(page, 1000)
    await I.dontSeeContent()
  })
})

test.describe("tooltip / scroll", () => {
  let I: TooltipModel

  const anyTooltip = (page: Page) => page.locator("[data-tooltip-content]")

  /** Scrolls the first trigger's nearest scrolling ancestor */
  async function scrollTriggerContainer(page: Page) {
    await page
      .locator("[data-tooltip-trigger]")
      .first()
      .evaluate((el) => {
        let parent = el.parentElement
        while (parent && getComputedStyle(parent).overflowY !== "auto") parent = parent.parentElement
        parent?.scrollBy(0, 40)
      })
    await advance(page, FRAME)
  }

  test.beforeEach(async ({ page }) => {
    I = new TooltipModel({ locator: page.locator("[data-tooltip-trigger]").first() })
    await page.clock.install()
    await page.goto("/tooltip/scroll")
  })

  test("closes a hovered tooltip when its container scrolls", async ({ page }) => {
    await I.hoverTrigger()
    await advance(page, OPEN_DELAY)
    await I.seeContent()

    await scrollTriggerContainer(page)
    await waitOutCloseDelay(page)
    // The next trigger may land under the pointer and open its own
    await I.dontSeeContent()
  })

  test("keeps a focused tooltip open when its container scrolls", async ({ page }) => {
    await focusBefore(I)
    await I.pressKey("Tab")
    await expect(anyTooltip(page)).toBeVisible()

    await scrollTriggerContainer(page)
    await waitOutCloseDelay(page)
    await expect(anyTooltip(page)).toBeVisible()
  })
})
