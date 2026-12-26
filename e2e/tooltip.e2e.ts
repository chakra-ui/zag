import { test } from "./_test"
import { TooltipModel } from "./models/tooltip.model"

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
    await I.dontSeeContent("tip-1")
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
    await I.dontSeeContent("tip-1")
  })

  test("should work with focus/blur for multiple tooltips", async () => {
    await I.focusPage()
    await I.pressKey("Tab")

    await I.seeContent("tip-1")

    await I.pressKey("Tab")
    await I.seeTriggerIsFocused("tip-2")

    await I.dontSeeContent("tip-1")
    await I.seeContent("tip-2")
  })

  test("closes on pointerdown", async () => {
    await I.hoverTrigger("tip-1")

    await I.seeContent("tip-1")

    await I.pointerdownTrigger("tip-1")
    await I.dontSeeContent("tip-1")
  })

  test("closes on esc press", async () => {
    await I.focusPage()
    await I.pressKey("Tab")

    await I.seeContent("tip-1")

    await I.pressKey("Escape")
    await I.dontSeeContent("tip-1")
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

test.describe("tooltip / dismissed while hovering", () => {
  test.beforeEach(async ({ page }) => {
    I = new TooltipModel(page)
    await page.clock.install()
    await I.goto()
  })

  test("opened by focus, stays closed after Escape until the pointer returns", async () => {
    await I.focusPage()
    await I.pressKey("Tab")
    await I.seeContent("tip-1")

    await I.hoverTrigger("tip-1", { wait: false })
    await I.pressKey("Escape")
    await I.dontSeeContent("tip-1")

    await I.moveWithinTrigger("tip-1")
    await I.skipOpenDelay()
    await I.dontSeeContent("tip-1")

    await I.hoverOutside()
    await I.hoverTrigger("tip-1", { wait: false })
    await I.skipOpenDelay()
    await I.seeContent("tip-1")
  })

  test("opened by focus, stays closed after a press", async () => {
    await I.focusPage()
    await I.pressKey("Tab")
    await I.seeContent("tip-1")

    await I.clickTrigger("tip-1")
    await I.dontSeeContent("tip-1")

    await I.moveWithinTrigger("tip-1")
    await I.skipOpenDelay()
    await I.dontSeeContent("tip-1")
  })

  test("opened by focus, stays closed after focus leaves", async () => {
    await I.focusPage()
    await I.pressKey("Tab")
    await I.seeContent("tip-1")

    await I.hoverTrigger("tip-1", { wait: false })
    await I.pressKey("Tab")
    await I.dontSeeContent("tip-1")

    await I.moveWithinTrigger("tip-1")
    await I.skipOpenDelay()
    await I.dontSeeContent("tip-1")
  })

  test("focused during the open delay, stays closed after Escape", async ({ page }) => {
    await I.focusPage()
    await page.clock.pauseAt(Date.now() + 60_000)
    await I.hoverTrigger("tip-1", { wait: false })
    await I.pressKey("Tab")
    await I.seeContent("tip-1")

    await I.pressKey("Escape")
    await I.skipOpenDelay()
    await I.dontSeeContent("tip-1")

    await I.moveWithinTrigger("tip-1")
    await I.skipOpenDelay()
    await I.dontSeeContent("tip-1")
  })
})

test.describe("tooltip / multiple triggers", () => {
  test.beforeEach(async ({ page }) => {
    I = new TooltipModel(page)
    await page.clock.install()
    await I.goto("/tooltip/multiple-trigger")
  })

  test("opened by focus, stays closed after Escape until the pointer moves to another trigger", async () => {
    await I.clickOutside()
    await I.pressKey("Tab")
    await I.seeTooltip("Laptop")

    await I.hoverRowTrigger("Laptop")
    await I.pressKey("Escape")
    await I.dontSeeTooltip()

    await I.hoverRowTrigger("Laptop", { x: 4, y: 4 })
    await I.skipOpenDelay()
    await I.dontSeeTooltip()

    await I.hoverOutside()
    await I.hoverRowTrigger("Mouse")
    await I.skipOpenDelay()
    await I.seeTooltip("Mouse")
  })

  test("switched to by hover, stays closed after Escape", async () => {
    await I.clickOutside()
    await I.pressKey("Tab")
    await I.seeTooltip("Laptop")

    await I.hoverRowTrigger("Mouse")
    await I.seeTooltip("Mouse")
    await I.pressKey("Escape")
    await I.dontSeeTooltip()

    await I.hoverRowTrigger("Mouse", { x: 4, y: 4 })
    await I.skipOpenDelay()
    await I.dontSeeTooltip()
  })
})
