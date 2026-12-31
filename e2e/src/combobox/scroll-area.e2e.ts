import { ComboboxModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: ComboboxModel

test.describe("combobox / scroll area", () => {
  test.beforeEach(async ({ page }) => {
    I = new ComboboxModel({ page })
    await page.goto("/combobox/scroll-area")
  })

  test("opens with the chosen item highlighted and in view", async () => {
    await I.seeInputValue("Togo")

    await I.clickTrigger()
    await I.seeItemIsHighlighted("Togo")
    await I.seeItemIsInView("Togo")
  })

  test("the keyboard scrolls the highlighted item into view", async () => {
    await I.clickTrigger()
    await I.seeItemIsInView("Togo")

    await I.pressKey("Home")
    await I.seeItemIsHighlighted("Zambia")
    await I.seeItemIsInView("Zambia")

    await I.pressKey("End")
    await I.seeItemIsHighlighted("Tunisia")
    await I.seeItemIsInView("Tunisia")
  })
})
