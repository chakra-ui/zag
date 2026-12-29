import { FieldModel } from "@zag-js/testing/playwright"
import { expect, test } from "../../_test"

let I: FieldModel

test.describe("field / custom control", () => {
  test.beforeEach(async ({ page }) => {
    I = new FieldModel({ page })
    await page.goto("/field/custom-control")
  })

  test("labels the control and uses aria state", async ({ page }) => {
    const control = page.getByRole("textbox", { name: "Bio" })
    await expect(control).toHaveAttribute("aria-describedby", /helper-text/)

    await control.click()
    await I.type("x".repeat(45))
    await expect(control).toHaveAttribute("aria-invalid", "true")

    await page.getByLabel("Disabled", { exact: true }).check()
    await expect(control).toHaveAttribute("aria-disabled", "true")
    await expect(control).not.toHaveAttribute("disabled")
  })
})
