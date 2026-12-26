import { ComboboxModel } from "@zag-js/testing/playwright"
import { expect, test } from "../../_test"

let I: ComboboxModel

test.describe("combobox / disabled item", () => {
  test.beforeEach(async ({ page }) => {
    I = new ComboboxModel({ page })
    await page.goto("/combobox/disabled-item")
  })

  test("opening highlights the first selected item that isn't disabled", async () => {
    await I.clickTrigger()
    await I.seeItemIsHighlighted("Cherry")
  })

  test("Enter keeps the highlighted item selected once it's disabled, and doesn't submit the form", async ({
    page,
  }) => {
    await I.clickTrigger()
    await I.seeItemIsHighlighted("Cherry")
    await I.pressKey("ArrowDown")
    await I.seeItemIsHighlighted("Grape")
    await I.seeItemIsDisabled("Grape")

    await I.pressKey("Enter")
    await I.seeContent()
    await I.seeItemIsSelected("Grape")
    await expect(page.getByTestId("submit-count")).toHaveText("0")
  })

  test("arrow keys continue from the highlighted item once it's disabled", async () => {
    await I.clickTrigger()
    await I.seeItemIsHighlighted("Cherry")
    await I.pressKey("ArrowDown")
    await I.seeItemIsDisabled("Grape")

    await I.pressKey("ArrowDown")
    await I.seeItemIsHighlighted("Mango")
  })
})
