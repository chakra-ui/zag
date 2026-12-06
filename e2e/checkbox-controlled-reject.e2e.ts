import { expect, test, type Page } from "./_test"

test.skip((process.env.FRAMEWORK ?? "react") !== "react", "This fixture uses the React example")

const submitted = (page: Page) =>
  page.locator("form").evaluate((form) => new FormData(form as HTMLFormElement).getAll("choice"))

test.beforeEach(async ({ page }) => {
  await page.goto("/checkbox/controlled-reject")
})

test("keeps a rejected label click out of the submitted form data", async ({ page }) => {
  await page.getByText("Choice", { exact: true }).click()
  await expect(page.getByTestId("requested")).toHaveText("true")
  await expect(page.getByTestId("hidden-input")).not.toBeChecked()
  expect(await submitted(page)).toEqual([])
})

test("keeps the accepted prop after a rejected keyboard toggle", async ({ page }) => {
  await page.getByRole("button", { name: "Set checked" }).click()
  const input = page.getByTestId("hidden-input")
  await expect(input).toBeChecked()
  await input.focus()
  await page.keyboard.press("Space")
  await expect(page.getByTestId("requested")).toHaveText("false")
  await expect(input).toBeChecked()
  expect(await submitted(page)).toEqual(["yes"])
})

test("restores indeterminate when the controlled update is rejected", async ({ page }) => {
  await page.getByRole("button", { name: "Set indeterminate" }).click()
  await page.getByText("Choice", { exact: true }).click()
  await expect(page.getByTestId("requested")).toHaveText("true")
  await expect(page.getByTestId("hidden-input")).toHaveJSProperty("indeterminate", true)
  expect(await submitted(page)).toEqual([])
})
