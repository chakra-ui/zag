import { test } from "./_test"
import { CLOSE_DELAY, OPEN_DELAY, SKIP_DELAY_WINDOW, TooltipModel } from "./models/tooltip.model"

let I: TooltipModel

test.describe("tooltip", () => {
  test.beforeEach(async ({ page }) => {
    I = new TooltipModel(page)
    await I.goto()
  })

  test("should open tooltip on hover interaction", async () => {
    await I.hoverTrigger("tip-1")
    await I.seeContent("tip-1")
    await I.hoverOutside()
    await I.waitOutCloseDelay()
    await I.dontSeeContent("tip-1")
  })

  test("content is hoverable by default", async () => {
    await I.hoverTrigger("tip-1")
    await I.seeContent("tip-1")

    await I.moveOntoContent("tip-1")
    await I.waitOutCloseDelay()
    await I.seeContent("tip-1")
  })

  test("should show only one tooltip at a time", async () => {
    await I.hoverTrigger("tip-1")
    await I.hoverTrigger("tip-2", { wait: false })
    await I.dontSeeContent("tip-1")
    await I.seeContent("tip-2")
  })

  test("should work with focus/blur", async () => {
    await I.focusPage()
    await I.pressKey("Tab")

    await I.seeContent("tip-1")

    await I.clickOutside()
    await I.waitOutCloseDelay()
    await I.dontSeeContent("tip-1")
  })

  test("should work with focus/blur for multiple tooltips", async () => {
    await I.focusPage()
    await I.pressKey("Tab")

    await I.seeContent("tip-1")

    await I.pressKey("Tab")
    await I.seeTriggerIsFocused("tip-2")

    await I.waitOutCloseDelay()
    await I.dontSeeContent("tip-1")
    await I.seeContent("tip-2")
  })

  test("closes on pointerdown", async () => {
    await I.hoverTrigger("tip-1")

    await I.seeContent("tip-1")

    await I.pointerdownTrigger("tip-1")
    await I.waitOutCloseDelay()
    await I.dontSeeContent("tip-1")
  })

  test("should not open after a click during the open delay", async () => {
    await I.hoverTrigger("tip-1", { wait: false })
    await I.clickTrigger("tip-1")

    await I.moveWithinTrigger("tip-1")
    await I.advance(OPEN_DELAY * 2)
    await I.dontSeeContent("tip-1")

    await I.hoverOutside()
    await I.hoverTrigger("tip-1")
    await I.seeContent("tip-1")
  })

  test("should not open after a pointerdown during the open delay", async () => {
    await I.hoverTrigger("tip-1", { wait: false })
    await I.pointerdownTrigger("tip-1")

    await I.moveWithinTrigger("tip-1")
    await I.advance(OPEN_DELAY * 2)
    await I.dontSeeContent("tip-1")
  })

  test("should skip the open delay shortly after another tooltip closes", async () => {
    await I.hoverTrigger("tip-1")
    await I.seeContent("tip-1")

    await I.hoverOutside()
    await I.advance(CLOSE_DELAY)
    await I.advance(CLOSE_DELAY)

    await I.hoverTrigger("tip-2", { wait: false })
    await I.seeContentWithoutDelay("tip-2")
  })

  test("should wait for the open delay once the skip window has passed", async () => {
    await I.hoverTrigger("tip-1")
    await I.seeContent("tip-1")

    await I.hoverOutside()
    await I.advance(CLOSE_DELAY + SKIP_DELAY_WINDOW * 2)

    await I.hoverTrigger("tip-2", { wait: false })
    await I.dontSeeContent("tip-2")

    await I.advance(OPEN_DELAY)
    await I.seeContent("tip-2")
  })

  test("closes on esc press", async () => {
    await I.focusPage()
    await I.pressKey("Tab")

    await I.seeContent("tip-1")

    await I.pressKey("Escape")
    await I.waitOutCloseDelay()
    await I.dontSeeContent("tip-1")
  })

  test.describe("interactive", () => {
    const ID = "tip-interactive"

    test.beforeEach(async () => {
      await I.goto("/tooltip/interactive")
    })

    test("content should be hoverable", async () => {
      await I.hoverTrigger(ID)
      await I.seeContent(ID)
      await I.seeContentIsHoverable(ID)
    })

    test("should stay open while the pointer travels to the content", async () => {
      await I.hoverTrigger(ID)
      await I.seeContent(ID)

      await I.moveIntoCorridor(ID)
      await I.waitOutCloseDelay()
      await I.seeContent(ID)

      await I.moveOntoContent(ID)
      await I.seeContent(ID)
    })

    test("should close when the pointer leaves the safe area", async () => {
      await I.hoverTrigger(ID)
      await I.seeContent(ID)

      await I.moveAwayFromContent(ID)
      await I.waitOutCloseDelay()
      await I.dontSeeContent(ID)
    })

    test("should close when hovering a sibling beside the trigger", async () => {
      await I.hoverTrigger(ID)
      await I.seeContent(ID)

      await I.hoverSibling()
      await I.waitOutCloseDelay()
      await I.dontSeeContent(ID)
    })

    test("should reopen on hover after closing", async () => {
      await I.hoverTrigger(ID)
      await I.seeContent(ID)

      await I.moveAwayFromContent(ID)
      await I.waitOutCloseDelay()
      await I.dontSeeContent(ID)

      await I.hoverTrigger(ID)
      await I.seeContent(ID)
    })
  })
})

test.describe("tooltip / aria-label", () => {
  test.beforeEach(async ({ page }) => {
    I = new TooltipModel(page)
    await I.goto("/tooltip/aria-label")
  })

  test("should describe the trigger with the aria-label", async () => {
    await I.focusPage()
    await I.pressKey("Tab")

    await I.seeContent("tip-1")
    await I.seeTriggerDescription("tip-1", "Save the document")
  })
})

test.describe("tooltip / disabled", () => {
  test.beforeEach(async ({ page }) => {
    I = new TooltipModel(page)
    await page.clock.install()
    await I.goto("/tooltip/disabled")
  })

  test("should open on the first hover after being re-enabled", async ({ page }) => {
    // toggle with the keyboard so the pointer stays on the trigger
    const toggleDisabled = async () => {
      await page.getByTestId("disabled").focus()
      await page.keyboard.press("Space")
    }

    await I.hoverTrigger("tip-1", { wait: false })
    await I.seeContent("tip-1")

    await toggleDisabled()
    await I.dontSeeContent("tip-1")

    await I.hoverOutside()
    await toggleDisabled()

    await I.hoverTrigger("tip-1", { wait: false })
    await I.seeContent("tip-1")
  })

  test("should stay dismissed when disabled is toggled while hovering", async ({ page }) => {
    const toggleDisabled = async () => {
      await page.getByTestId("disabled").focus()
      await page.keyboard.press("Space")
    }

    await I.hoverTrigger("tip-1", { wait: false })
    await I.seeContent("tip-1")

    await page.keyboard.press("Escape")
    await I.dontSeeContent("tip-1")

    await toggleDisabled()
    await toggleDisabled()

    // move within the trigger without leaving it, then skip past the open delay
    await page.getByTestId("tip-1-trigger").hover({ position: { x: 4, y: 4 } })
    await page.clock.runFor(1000)
    await I.dontSeeContent("tip-1")
  })
})

test.describe("tooltip / scroll", () => {
  let I: TooltipModel

  test.beforeEach(async ({ page }) => {
    I = new TooltipModel(page)
    await I.goto("/tooltip/scroll")
  })

  test("closes a hovered tooltip when its container scrolls", async () => {
    await I.hoverFirstTrigger()
    await I.seeOpenTooltip()

    await I.scrollTriggerContainer()
    await I.waitOutCloseDelay()
    await I.dontSeeOpenTooltip()
  })

  test("keeps a focused tooltip open when its container scrolls", async () => {
    await I.focusPage()
    await I.pressKey("Tab")
    await I.seeOpenTooltip()

    await I.scrollTriggerContainer()
    await I.waitOutCloseDelay()
    await I.seeOpenTooltip()
  })
})
