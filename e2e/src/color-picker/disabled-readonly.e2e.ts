import { ColorPickerModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"

/** The picker whose label reads exactly `label` */
const picker = (page: Page, label: string) =>
  new ColorPickerModel({
    locator: page.locator("[data-color-picker-root]").filter({
      has: page.locator("[data-color-picker-label]").getByText(label, { exact: true }),
    }),
  })

const errorText = (page: Page) => page.getByText("Pick a color with enough contrast")

test.describe("color-picker / disabled and read-only", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/color-picker/disabled-readonly")
  })

  test("a disabled picker can't be opened", async ({ page }) => {
    const disabled = picker(page, "Disabled")
    await disabled.seeTriggerIsDisabled()
    await disabled.seeChannelInputIsDisabled("hex")

    await disabled.clickTrigger({ force: true })
    await disabled.dontSeeContent()
  })

  test("a read-only picker can't be opened", async ({ page }) => {
    const readOnly = picker(page, "Read-only")
    await readOnly.seeChannelInputIsReadOnly("hex")

    await readOnly.clickTrigger()
    await readOnly.dontSeeContent()
  })

  test("an invalid picker is marked until it's fixed", async ({ page }) => {
    const invalid = picker(page, "Invalid")
    await invalid.seeIsInvalid()
    await expect(errorText(page)).toBeVisible()

    await page.getByRole("checkbox", { name: "Mark as invalid" }).click()
    await invalid.dontSeeIsInvalid()
    await expect(errorText(page)).toHaveCount(0)
  })
})
