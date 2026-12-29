import { expect, test } from "../../_test"

test.describe("toolbar / with number input", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/toolbar/with-number-input")
  })

  test("[with-number-input] the input keeps its own id, so the steppers still control it", async ({ page }) => {
    const input = page.locator("input[data-toolbar-item]")
    const inputId = await input.getAttribute("id")
    expect(inputId).toMatch(/:input$/)
    await expect(page.getByRole("button", { name: "Zoom in" })).toHaveAttribute("aria-controls", inputId!)
    await expect(input).toHaveAttribute("data-toolbar-value", "zoom")
  })
})
