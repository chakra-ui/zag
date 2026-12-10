import { expect, test, type Page } from "../../_test"

const notifications = (page: Page) => page.getByRole("switch", { name: "Notifications" })

const save = async (page: Page) => {
  await page.getByRole("button", { name: "Save" }).click()
  return page.getByTestId("form-output")
}

test.describe("switch / controlled", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/switch/controlled")
  })

  test("a click the parent accepts turns it on and puts it in the form", async ({ page }) => {
    await page.getByText("Notifications", { exact: true }).click()
    await expect(notifications(page)).toBeChecked()
    await expect(await save(page)).toHaveText("notifications=on")
  })

  test("a change from outside moves the native input and the form", async ({ page }) => {
    await page.getByRole("button", { name: "Toggle from outside" }).click()
    await expect(notifications(page)).toBeChecked()
    await page.getByRole("button", { name: "Toggle from outside" }).click()
    await expect(notifications(page)).not.toBeChecked()
    await expect(await save(page)).toHaveText("(no fields sent)")
  })
})
