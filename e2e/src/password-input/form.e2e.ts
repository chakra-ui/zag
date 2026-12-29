import { PasswordInputModel } from "@zag-js/testing/playwright"
import { test, expect } from "../../_test"

let I: PasswordInputModel

test.describe("password-input / form", () => {
  test.beforeEach(async ({ page }) => {
    I = new PasswordInputModel({ page })
    await page.goto("/password-input/form")
    await I.focusInput()
    await I.type("hunter2")
  })

  test("Enter in the input submits under its name and doesn't show the password", async ({ page }) => {
    await I.pressKey("Enter")
    await expect(page.getByText('"password": "•••• (7 characters)"')).toBeVisible()
    await I.dontSeePasswordIsVisible()
  })

  test("submitting hides a visible password", async ({ page }) => {
    await I.clickVisibilityTrigger()
    await I.seePasswordIsVisible()
    await page.getByRole("button", { name: "Save password" }).click()
    await expect(page.getByText('"password": "•••• (7 characters)"')).toBeVisible()
    await I.dontSeePasswordIsVisible()
  })

  test("resetting hides a visible password", async ({ page }) => {
    await I.clickVisibilityTrigger()
    await I.seePasswordIsVisible()
    await page.getByRole("button", { name: "Reset" }).click()
    await I.dontSeePasswordIsVisible()
  })
})
