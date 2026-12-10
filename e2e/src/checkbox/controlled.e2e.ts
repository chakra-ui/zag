import { expect, test, type Page } from "../../_test"

const updates = (page: Page) => page.getByRole("checkbox", { name: /Email me product updates/ })

test.describe("checkbox / controlled", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/checkbox/controlled")
  })

  test("a click the parent accepts checks the native input", async ({ page }) => {
    await page.getByText("Email me product updates").click()
    await expect(updates(page)).toBeChecked()
    await expect(page.getByText("checked: true")).toBeVisible()
  })

  test("a change from outside moves the native input", async ({ page }) => {
    await page.getByRole("button", { name: "Toggle from outside" }).click()
    await expect(updates(page)).toBeChecked()
    await page.getByRole("button", { name: "Toggle from outside" }).click()
    await expect(updates(page)).not.toBeChecked()
  })
})
