import { expect, test, type Page } from "../../_test"
import { openPopupWindow, pausePage } from "../../_utils"

test.describe("dialog / popup window", () => {
  let popup: Page

  test.beforeEach(async ({ page }) => {
    await page.goto("/dialog/popup-window")
    popup = await openPopupWindow(page)
    await pausePage(page)
  })

  test("moves focus in and returns it on close", async () => {
    const trigger = popup.getByRole("button", { name: "Open dialog" })
    await trigger.click()
    await expect(popup.getByRole("textbox", { name: "Name" })).toBeFocused()

    await popup.keyboard.press("Escape")
    await expect(popup.getByRole("dialog")).toBeHidden()
    await expect(trigger).toBeFocused()
  })
})
