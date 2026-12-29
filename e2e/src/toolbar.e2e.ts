import { ToolbarModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../_test"
import { hideElement } from "../_utils"

const toolbarRoot = (page: Page) => page.locator("[data-toolbar-root]")

/** Clicks the toolbar's own padding, away from any item */
async function clickEmptyArea(page: Page) {
  const box = await toolbarRoot(page).boundingBox()
  if (!box) throw new Error("toolbar is not rendered")
  await page.mouse.click(box.x + box.width - 2, box.y + box.height / 2)
}

/** Squeezes the toolbar so its items overflow and it scrolls horizontally */
async function makeToolbarOverflow(page: Page) {
  await toolbarRoot(page).evaluate((el) => {
    el.style.width = "160px"
    el.style.overflowX = "auto"
    el.style.flexWrap = "nowrap"
  })
}

let I: ToolbarModel

test.describe("toolbar", () => {
  test.beforeEach(async ({ page }) => {
    I = new ToolbarModel({ page })
  })

  test("should have no accessibility violation", async ({ page }) => {
    await page.goto("/toolbar/basic")
    await I.checkAccessibility()
  })

  test("[keyboard] focusing the toolbar redirects to the first item", async ({ page }) => {
    await page.goto("/toolbar/basic")
    await I.focusRoot()
    await I.seeItemIsFocused("Align left")
  })

  test("[keyboard] arrow nav skips an item the page hides", async ({ page }) => {
    await page.goto("/toolbar/basic")
    await hideElement(page.getByLabel("Align right", { exact: true }))
    await I.focusRoot()
    await I.seeItemIsFocused("Align left")

    await I.pressKey("ArrowRight")
    await I.seeItemIsFocused("Cut")
  })

  test("[keyboard] arrow nav crosses group boundaries in one flat sequence", async ({ page }) => {
    await page.goto("/toolbar/basic")
    await I.focusRoot()
    await I.seeItemIsFocused("Align left")

    await I.pressKey("ArrowRight")
    await I.seeItemIsFocused("Align right")

    await I.pressKey("ArrowRight")
    await I.seeItemIsFocused("Cut")

    await I.pressKey("ArrowRight")
    await I.seeItemIsFocused("Copy")

    await I.pressKey("ArrowRight")
    await I.seeItemIsFocused("Paste")
  })

  test("[keyboard] ArrowLeft moves backward and loops to the last item", async ({ page }) => {
    await page.goto("/toolbar/basic")
    await I.focusRoot()
    await I.seeItemIsFocused("Align left")

    await I.pressKey("ArrowLeft")
    await I.seeItemIsFocused("Edited 51m ago")
  })

  test("[keyboard] Tab exits the whole toolbar as a single stop", async ({ page }) => {
    await page.goto("/toolbar/basic")
    await I.focusRoot()
    // focus moves a frame after each key, so step one at a time
    await I.pressKey("ArrowRight")
    await I.seeItemIsFocused("Align right")
    await I.pressKey("ArrowRight")
    await I.seeItemIsFocused("Cut")

    await page.keyboard.press("Tab")
    await I.dontSeeItemIsFocused("Cut")
  })

  test("[orientation] vertical toolbar uses ArrowUp/ArrowDown, ArrowLeft/Right are inert", async ({ page }) => {
    await page.goto("/toolbar/orientation")
    await I.focusRoot()
    await I.seeItemIsFocused("Cut")

    await I.pressKey("ArrowRight")
    await I.seeItemIsFocused("Cut")

    await I.pressKey("ArrowDown")
    await I.seeItemIsFocused("Copy")
  })

  test("[disabled] fully disabled item is skipped by arrow keys", async ({ page }) => {
    await page.goto("/toolbar/disabled-items")
    await I.focusRoot()
    await I.seeItemIsFocused("Cut")

    await I.pressKey("ArrowRight")
    await I.seeItemIsFocused("Paste")
  })

  test("[disabled] disabled-but-focusable item is reachable but does not activate", async ({ page }) => {
    await page.goto("/toolbar/disabled-items")
    await I.focusRoot()
    await I.pressKey("ArrowRight")
    await I.seeItemIsFocused("Paste")

    await page.keyboard.press("Enter")
    await expect(page.getByText("Activated:")).toHaveText("Activated: (none)")
  })

  test("[disabled] a disabled toolbar can still be reached and navigated with the keyboard", async ({
    page,
    controls,
  }) => {
    await page.goto("/toolbar/basic")
    await controls.bool("disabled")

    await I.focusRoot()
    await I.seeItemIsFocused("Align left")

    await I.pressKey("ArrowRight")
    await I.seeItemIsFocused("Align right")
    await I.pressKey("ArrowRight")
    await I.seeItemIsFocused("Cut")
  })

  test("[pointer] clicking an empty part of the toolbar leaves focus where it was", async ({ page }) => {
    await page.goto("/toolbar/basic")
    await I.clickItem("Cut")
    await I.seeItemIsFocused("Cut")

    await clickEmptyArea(page)
    await I.dontSeeRootIsFocused()
    await I.seeItemIsFocused("Cut")
  })

  test("[overflow] moving focus scrolls the item into view", async ({ page }) => {
    await page.goto("/toolbar/basic")
    await makeToolbarOverflow(page)
    await I.focusRoot()

    await I.pressKey("End")
    await I.seeItemIsFocused("Edited 51m ago")
    await I.seeItemIsInView("Edited 51m ago")

    await I.pressKey("Home")
    await I.seeItemIsFocused("Align left")
    await I.seeItemIsInView("Align left")
  })

  test("[rtl] ArrowLeft moves forward and ArrowRight moves backward", async ({ page }) => {
    await page.goto("/toolbar/rtl")
    await I.focusRoot()
    await I.seeItemIsFocused("Cut")

    await I.pressKey("ArrowLeft")
    await I.seeItemIsFocused("Copy")

    await I.pressKey("ArrowRight")
    await I.seeItemIsFocused("Cut")
  })

  test("[disabled] arrow keys skip a natively disabled select trigger", async ({ page, controls }) => {
    await page.goto("/toolbar/basic")
    await controls.bool("disabled")
    await I.focusItem("Paste")

    await I.pressKey("ArrowRight")
    await I.seeItemIsFocused("Edited 51m ago")
  })

  test("[toggle-group] arrow keys move from the toggles to the next toolbar item", async ({ page }) => {
    await page.goto("/toolbar/basic")
    await I.focusRoot()
    await I.seeItemIsFocused("Align left")

    await I.pressKey("ArrowRight")
    await I.seeItemIsFocused("Align right")

    await I.pressKey("ArrowRight")
    await I.seeItemIsFocused("Cut")
  })

  test("[toggle-group] leaves one tab stop after focus moves on", async ({ page }) => {
    await page.goto("/toolbar/basic")
    await I.focusRoot()
    await I.pressKey("ArrowRight")
    await I.seeItemIsFocused("Align right")
    await I.seeItemIsTabbable("Align right")

    await I.pressKey("ArrowRight")
    await I.seeItemIsFocused("Cut")
    await I.seeItemIsTabbable("Cut")
  })

  test("[toggle-group] clicking a toggle presses it and makes it the tab stop", async ({ page }) => {
    await page.goto("/toolbar/basic")
    await page.getByRole("button", { name: "Align right" }).click()

    await expect(page.getByRole("button", { name: "Align right" })).toHaveAttribute("aria-pressed", "true")
    await I.seeItemIsTabbable("Align right")
    await expect(page.locator("[data-toolbar-root] [tabindex='0']")).toHaveCount(1)
  })

  test("[toggle-group] arrow keys cross from one toggle group to the next", async ({ page }) => {
    await page.goto("/toolbar/rich-text-editor")
    await I.focusItem("Underline")

    await I.pressKey("ArrowRight")
    await I.seeItemIsFocused("Align left")
    await I.pressKey("ArrowLeft")
    await I.seeItemIsFocused("Underline")
  })

  test("[segmented-control] the toolbar's arrow keys move across segments without selecting them", async ({ page }) => {
    await page.goto("/toolbar/with-segmented-control")
    await I.focusRoot()
    await I.seeItemIsFocused("Filter")

    await I.pressKey("ArrowRight")
    await I.seeItemIsFocused("Sort")
    await I.pressKey("ArrowRight")
    await I.seeItemIsFocused("List")
    await I.pressKey("ArrowRight")
    await I.seeItemIsFocused("Board")
    await I.pressKey("ArrowRight")
    await I.seeItemIsFocused("Calendar")
    await I.pressKey("ArrowRight")
    await I.seeItemIsFocused("Share")
    await expect(page.getByRole("radio", { name: "Board" })).toHaveAttribute("aria-checked", "true")

    await I.pressKey("ArrowLeft")
    await I.seeItemIsFocused("Calendar")
    await page.keyboard.press("Space")
    await expect(page.getByRole("radio", { name: "Calendar" })).toHaveAttribute("aria-checked", "true")
  })

  test("[segmented-control] the arrow keys across the toolbar move and select within it", async ({ page }) => {
    await page.goto("/toolbar/with-segmented-control")
    await I.focusRoot()
    await I.focusItem("Board")

    await page.keyboard.press("ArrowDown")
    await I.seeItemIsFocused("Calendar")
    await expect(page.getByRole("radio", { name: "Calendar" })).toHaveAttribute("aria-checked", "true")
  })

  test("[segmented-control] Home and End belong to the toolbar", async ({ page }) => {
    await page.goto("/toolbar/with-segmented-control")
    await I.focusRoot()
    await I.focusItem("Board")

    await I.pressKey("End")
    await I.seeItemIsFocused("Share")
    await I.pressKey("Home")
    await I.seeItemIsFocused("Filter")
  })

  test("[segmented-control] keeps one tab stop for the whole toolbar", async ({ page }) => {
    await page.goto("/toolbar/with-segmented-control")
    await I.focusRoot()
    await I.focusItem("Board")
    await I.seeItemIsTabbable("Board")
    await expect(page.locator("[data-toolbar-root] [tabindex='0']")).toHaveCount(1)

    await I.pressKey("ArrowRight")
    await I.seeItemIsFocused("Calendar")
    await I.seeItemIsTabbable("Calendar")
    await expect(page.locator("[data-toolbar-root] [tabindex='0']")).toHaveCount(1)
  })

  test("[with-menu] opening the menu suspends toolbar arrow nav; closing restores it", async ({ page }) => {
    await page.goto("/toolbar/with-menu")
    await I.focusRoot()
    await I.pressKey("ArrowLeft")
    await I.seeItemIsFocused("More actions")

    await page.keyboard.press("Enter")
    await expect(page.getByRole("menu")).toBeFocused()

    await page.keyboard.press("ArrowDown")
    await expect(page.getByRole("menuitem", { name: "Keyboard Shortcuts" })).toHaveAttribute("data-highlighted", "")

    await page.keyboard.press("Escape")
    await I.seeItemIsFocused("More actions")

    await I.pressKey("ArrowLeft")
    await I.seeItemIsFocused("Paste")
  })

  test("[with-menu] the menu keeps its own trigger id, so its content stays named", async ({ page }) => {
    await page.goto("/toolbar/with-menu")
    const trigger = page.getByRole("button", { name: "More actions" })
    const triggerId = await trigger.getAttribute("id")
    expect(triggerId).toMatch(/:trigger$/)

    await trigger.click()
    await expect(page.getByRole("menu")).toHaveAttribute("aria-labelledby", triggerId!)
  })

  test("[with-checkbox] the checkbox toggles and the arrow keys move past it", async ({ page }) => {
    await page.goto("/toolbar/with-checkbox")
    const checkbox = page.getByRole("checkbox", { name: "Track changes" })

    await I.focusItem("Copy")
    await I.pressKey("ArrowRight")
    await expect(checkbox).toBeFocused()

    await I.pressKey(" ")
    await expect(checkbox).toBeChecked()

    await I.pressKey("Home")
    await I.seeItemIsFocused("Cut")
  })

  test("[with-number-input] the input keeps its own id, so the steppers still control it", async ({ page }) => {
    await page.goto("/toolbar/with-number-input")
    const input = page.locator("input[data-toolbar-item]")
    const inputId = await input.getAttribute("id")
    expect(inputId).toMatch(/:input$/)
    await expect(page.getByRole("button", { name: "Zoom in" })).toHaveAttribute("aria-controls", inputId!)
    await expect(input).toHaveAttribute("data-toolbar-value", "zoom")
  })
})
