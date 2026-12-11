import { expect, test } from "./_test"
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

  test("lets clicks through a non-interactive tooltip", async ({ page }) => {
    await I.hoverTrigger("tip-1", { wait: false })
    await I.seeContent("tip-1")

    const tooltip = page.getByTestId("tip-1-tooltip")
    await expect(tooltip).toBeInViewport()

    const point = await tooltip.evaluate((tooltip) => {
      const { x, y, width, height } = tooltip.getBoundingClientRect()
      const button = document.createElement("button")
      button.type = "button"
      button.textContent = "Overlapped button"
      Object.assign(button.style, {
        position: "fixed",
        left: `${x}px`,
        top: `${y}px`,
        width: `${width}px`,
        height: `${height}px`,
        zIndex: "0",
      })
      button.addEventListener("click", () => {
        button.textContent = "Clicked"
      })
      document.querySelector("main")!.prepend(button)
      return { x: x + width / 2, y: y + height / 2 }
    })

    await page.mouse.click(point.x, point.y)
    await expect(page.getByRole("button", { name: "Clicked", exact: true })).toBeVisible()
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
