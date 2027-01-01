import { expect, test, type Page } from "../../_test"
import { openPopupWindow, pausePage, seeBelow } from "../../_utils"

test.describe("menu / popup window", () => {
  let popup: Page

  test.beforeEach(async ({ page }) => {
    await page.goto("/menu/popup-window")
    popup = await openPopupWindow(page)
    await pausePage(page)
  })

  test("opens under its trigger, takes focus and closes on an outside click", async () => {
    const trigger = popup.getByRole("button", { name: "Actions" })
    const content = popup.getByRole("menu")
    await trigger.click()
    await seeBelow(content, trigger)
    await expect(content).toBeFocused()

    await popup.getByText("Outside").click()
    await expect(content).toBeHidden()
  })

  test("resets typeahead after a pause", async () => {
    await popup.getByRole("button", { name: "Actions" }).click()
    await expect(popup.getByRole("menu")).toBeFocused()
    await popup.keyboard.press("e")
    await expect(popup.getByRole("menuitem", { name: "Edit" })).toHaveAttribute("data-highlighted", "")
    await popup.waitForTimeout(500)
    await popup.keyboard.press("c")
    await expect(popup.getByRole("menuitem", { name: "Copy" })).toHaveAttribute("data-highlighted", "")
  })
})
