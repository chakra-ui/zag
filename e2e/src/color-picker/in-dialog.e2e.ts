import { ColorPickerModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"

let I: ColorPickerModel

const dialog = (page: Page) => page.getByRole("dialog", { name: "Primary Color Selection" })
const picker = (page: Page) => page.getByRole("dialog", { name: "Select Color" })

test.describe("color-picker / in dialog", () => {
  test.beforeEach(async ({ page }) => {
    I = new ColorPickerModel({ page })
    await page.goto("/color-picker/in-dialog")
    await page.getByRole("button", { name: "Open Dialog" }).first().click()
    await I.clickTrigger()
    await expect(picker(page)).toBeVisible()
  })

  test("using the picker keeps the dialog open", async ({ page }) => {
    await picker(page).locator("[data-color-picker-area]").click()
    await expect(picker(page)).toBeVisible()
    await expect(dialog(page)).toBeVisible()
  })

  test("Escape closes the picker, then the dialog", async ({ page }) => {
    await I.pressKey("Escape")
    await expect(picker(page)).toBeHidden()
    await expect(dialog(page)).toBeVisible()

    await I.pressKey("Escape")
    await expect(dialog(page)).toBeHidden()
  })

  test("a press on the dialog only closes the picker", async ({ page }) => {
    // The picker covers the dialog's top left
    const box = await dialog(page).boundingBox()
    await dialog(page).click({ position: { x: box!.width - 20, y: box!.height - 20 } })
    await expect(picker(page)).toBeHidden()
    await expect(dialog(page)).toBeVisible()
  })
})
