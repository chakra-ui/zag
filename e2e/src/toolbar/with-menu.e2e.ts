import { ToolbarModel } from "@zag-js/testing/playwright"
import { expect, test } from "../../_test"

let I: ToolbarModel

test.describe("toolbar / with menu", () => {
  test.beforeEach(async ({ page }) => {
    I = new ToolbarModel({ page })
    await page.goto("/toolbar/with-menu")
  })

  test("[with-menu] opening the menu suspends toolbar arrow nav; closing restores it", async ({ page }) => {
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
    const trigger = page.getByRole("button", { name: "More actions" })
    const triggerId = await trigger.getAttribute("id")
    expect(triggerId).toMatch(/:trigger$/)

    await trigger.click()
    await expect(page.getByRole("menu")).toHaveAttribute("aria-labelledby", triggerId!)
  })
})
