import { expect, test, type Page } from "../../_test"

const usage = (page: Page) => page.getByRole("checkbox", { name: /Share usage data/ })
const all = (page: Page) => page.getByRole("checkbox", { name: /Select all files/ })

const submit = async (page: Page) => {
  await page.getByRole("button", { name: "Submit" }).click()
  return page.getByTestId("form-output")
}

test.describe("checkbox / controlled-refused", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/checkbox/controlled-refused")
  })

  test("a refused uncheck keeps the native input checked and in the form", async ({ page }) => {
    await page.getByText("Share usage data").click()
    await expect(usage(page)).toBeChecked()
    await expect(await submit(page)).toHaveText("usage=on")
  })

  test("a refused uncheck by Space keeps the native input checked", async ({ page }) => {
    await usage(page).focus()
    await page.keyboard.press(" ")
    await expect(usage(page)).toBeChecked()
    await page.keyboard.press(" ")
    await expect(usage(page)).toBeChecked()
  })

  test("a change answered with indeterminate leaves the native input unchecked and out of the form", async ({
    page,
  }) => {
    await page.getByText("Select all files").click()
    await expect(all(page)).toHaveJSProperty("indeterminate", true)
    await expect(all(page)).not.toBeChecked()
    await expect(await submit(page)).toHaveText("usage=on")
  })
})
