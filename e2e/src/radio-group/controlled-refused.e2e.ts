import { expect, test, type Page } from "../../_test"

const option = (page: Page, name: string) => page.getByRole("radio", { name })

const save = async (page: Page) => {
  await page.getByRole("button", { name: "Save plan" }).click()
  return page.getByTestId("form-output")
}

test.describe("radio-group / controlled-refused", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/radio-group/controlled-refused")
  })

  test("a refused pick keeps the native input on the controlled value", async ({ page }) => {
    await page.getByText("Enterprise", { exact: true }).click()
    await expect(option(page, "Enterprise")).not.toBeChecked()
    await expect(option(page, "Free")).toBeChecked()
    await expect(await save(page)).toHaveText("plan=free")
  })

  test("a refused pick after an accepted one keeps the accepted value", async ({ page }) => {
    await page.getByText("Pro", { exact: true }).click()
    await page.getByText("Enterprise", { exact: true }).click()
    await expect(option(page, "Pro")).toBeChecked()
    await expect(await save(page)).toHaveText("plan=pro")
  })

  test("an arrow key onto a refused option keeps the native input on the controlled value", async ({ page }) => {
    await page.getByText("Pro", { exact: true }).click()
    await page.keyboard.press("ArrowDown")
    await expect(option(page, "Enterprise")).not.toBeChecked()
    await expect(option(page, "Pro")).toBeChecked()
    await expect(await save(page)).toHaveText("plan=pro")
  })
})
