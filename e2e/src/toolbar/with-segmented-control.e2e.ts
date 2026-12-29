import { ToolbarModel } from "@zag-js/testing/playwright"
import { expect, test } from "../../_test"

let I: ToolbarModel

test.describe("toolbar / with segmented control", () => {
  test.beforeEach(async ({ page }) => {
    I = new ToolbarModel({ page })
    await page.goto("/toolbar/with-segmented-control")
  })

  test("[segmented-control] the toolbar's arrow keys move across segments without selecting them", async ({ page }) => {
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
    await I.focusRoot()
    await I.focusItem("Board")

    await page.keyboard.press("ArrowDown")
    await I.seeItemIsFocused("Calendar")
    await expect(page.getByRole("radio", { name: "Calendar" })).toHaveAttribute("aria-checked", "true")
  })

  test("[segmented-control] Home and End belong to the toolbar", async () => {
    await I.focusRoot()
    await I.focusItem("Board")

    await I.pressKey("End")
    await I.seeItemIsFocused("Share")
    await I.pressKey("Home")
    await I.seeItemIsFocused("Filter")
  })

  test("[segmented-control] keeps one tab stop for the whole toolbar", async ({ page }) => {
    await I.focusRoot()
    await I.focusItem("Board")
    await I.seeItemIsTabbable("Board")
    await expect(page.locator("[data-toolbar-root] [tabindex='0']")).toHaveCount(1)

    await I.pressKey("ArrowRight")
    await I.seeItemIsFocused("Calendar")
    await I.seeItemIsTabbable("Calendar")
    await expect(page.locator("[data-toolbar-root] [tabindex='0']")).toHaveCount(1)
  })
})
