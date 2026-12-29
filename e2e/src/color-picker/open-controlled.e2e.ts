import { ColorPickerModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"

let I: ColorPickerModel

const output = (page: Page, label: string) => page.getByLabel(label, { exact: true })

test.describe("color-picker / open-controlled", () => {
  test.beforeEach(async ({ page }) => {
    I = new ColorPickerModel({ page })
    await page.goto("/color-picker/open-controlled")
  })

  test("should open and close from the external button", async ({ page, ui }) => {
    await expect(output(page, "Open state")).toHaveText("false")

    await ui.clickButton("Open picker")
    await I.seeContent()
    await expect(output(page, "Open state")).toHaveText("true")

    await ui.clickButton("Close picker")
    await I.dontSeeContent()
    await expect(output(page, "Open state")).toHaveText("false")
  })

  test("should sync the open state when dismissed", async ({ page }) => {
    await I.clickTrigger()
    await I.seeContent()
    await expect(output(page, "Open state")).toHaveText("true")

    await I.pressKey("Escape")
    await I.dontSeeContent()
    await expect(output(page, "Open state")).toHaveText("false")
  })
})
