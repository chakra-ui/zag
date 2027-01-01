import { DialogModel } from "@zag-js/testing/playwright"
import { expect, test } from "../../_test"

let I: DialogModel

test.describe("dialog / initial focus", () => {
  test.beforeEach(async ({ page }) => {
    I = new DialogModel({ page })
  })

  test("[initialFocusEl] focuses that element instead of the first control", async ({ page }) => {
    await page.goto("/dialog/initial-focus")
    await I.clickTrigger()
    await expect(page.getByPlaceholder("Enter name...")).toBeFocused()
  })

  test("[data-autofocus] focuses the marked element", async ({ page }) => {
    await page.goto("/dialog/autofocus-attr")
    await I.clickTrigger()
    await expect(page.getByPlaceholder("Enter name...")).toBeFocused()
  })

  test("[data-no-autofocus] skips the marked elements", async ({ page }) => {
    await page.goto("/dialog/no-autofocus-attr")
    await I.clickTrigger()
    await expect(page.getByRole("button", { name: "Cancel" })).toBeFocused()
  })
})
