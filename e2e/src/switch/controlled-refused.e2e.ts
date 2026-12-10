import { expect, test, type Page } from "../../_test"

const twoFactor = (page: Page) => page.getByRole("switch", { name: "Two-factor authentication" })
const beta = (page: Page) => page.getByRole("switch", { name: "Beta features" })

const save = async (page: Page) => {
  await page.getByRole("button", { name: "Save" }).click()
  return page.getByTestId("form-output")
}

test.describe("switch / controlled-refused", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/switch/controlled-refused")
  })

  test("a refused turn-on keeps the native input off and out of the form", async ({ page }) => {
    await page.getByText("Beta features", { exact: true }).click()
    await expect(beta(page)).not.toBeChecked()
    await expect(await save(page)).toHaveText("(no fields sent)")
  })

  test("an accepted turn-on, then a refused turn-off, keeps it on", async ({ page }) => {
    await page.getByText("Two-factor authentication", { exact: true }).click()
    await expect(twoFactor(page)).toBeChecked()
    await page.getByText("Two-factor authentication", { exact: true }).click()
    await expect(twoFactor(page)).toBeChecked()
    await expect(await save(page)).toHaveText("twoFactor=on")
  })

  test("a refused change by Space keeps the native input off", async ({ page }) => {
    await beta(page).focus()
    await page.keyboard.press(" ")
    await expect(beta(page)).not.toBeChecked()
  })
})
