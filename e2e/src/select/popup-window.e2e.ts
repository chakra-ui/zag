import { expect, test, type Page } from "../../_test"
import { openPopupWindow, pausePage, seeBelow } from "../../_utils"

test.describe("select / popup window", () => {
  let popup: Page

  test.beforeEach(async ({ page }) => {
    await page.goto("/select/popup-window")
    popup = await openPopupWindow(page)
    await pausePage(page)
  })

  test("opens under its trigger, picks an item and returns focus", async () => {
    const trigger = popup.getByRole("combobox", { name: "Fruit" })
    const content = popup.getByRole("listbox")
    await trigger.click()
    await seeBelow(content, trigger)
    await expect(content).toBeFocused()

    await popup.getByRole("option", { name: "Banana" }).click()
    await expect(content).toBeHidden()
    await expect(trigger).toHaveText("Banana")
    await expect(trigger).toBeFocused()
  })
})
