import { expect, test } from "../../_test"

test.describe("tree view / checkbox", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/tree-view/checkbox")
  })

  test("each node checkbox is named by its node", async ({ page }) => {
    await expect(page.getByRole("checkbox", { name: "node_modules" })).toBeVisible()
    await expect(page.getByRole("checkbox", { name: "package.json" })).toBeVisible()
  })
})
