import { ToolbarModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"
import { hideElement } from "../../_utils"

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
  test.beforeEach(({ page }) => {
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
})
