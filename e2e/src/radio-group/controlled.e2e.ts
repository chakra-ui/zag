import { expect, test, type Page } from "../../_test"

const option = (page: Page, name: string) => page.getByRole("radio", { name })

const save = async (page: Page) => {
  await page.getByRole("button", { name: "Save plan" }).click()
  return page.getByTestId("form-output")
}

test.describe("radio-group / controlled", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/radio-group/controlled")
  })

  test("a pick the parent accepts checks the native input and goes in the form", async ({ page }) => {
    await page.getByText("Pro", { exact: true }).click()
    await expect(option(page, "Pro")).toBeChecked()
    await expect(await save(page)).toHaveText("plan=pro")
  })

  test("an arrow key the parent accepts moves the native input", async ({ page }) => {
    await page.getByText("Pro", { exact: true }).click()
    await page.keyboard.press("ArrowDown")
    await expect(option(page, "Enterprise")).toBeChecked()
    await expect(await save(page)).toHaveText("plan=enterprise")
  })

  test("a change from outside moves the native input and the form", async ({ page }) => {
    await page.getByRole("button", { name: "Set Enterprise from outside" }).click()
    await expect(option(page, "Enterprise")).toBeChecked()
    await expect(option(page, "Free")).not.toBeChecked()
    await expect(await save(page)).toHaveText("plan=enterprise")
  })
})
