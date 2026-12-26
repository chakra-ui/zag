import { CascadeSelectModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: CascadeSelectModel

test.describe("cascade-select / disabled item", () => {
  test.beforeEach(async ({ page }) => {
    I = new CascadeSelectModel({ page })
    await page.goto("/cascade-select/disabled-item")
  })

  test("a click highlights the parent of a disabled selected item", async () => {
    await I.clickTrigger()
    await I.seeItemIsHighlighted("Africa")
    await I.seeNumberOfHighlightedItems(1)
  })

  test("Enter doesn't choose the highlighted item once it's disabled", async () => {
    await I.clickTrigger()
    await I.seeItemIsHighlighted("Africa")
    await I.pressKey("ArrowRight")
    await I.seeItemIsHighlighted("Kenya")
    await I.seeItemIsDisabled("Kenya")

    await I.pressKey("Enter")
    await I.seeValueText("Africa / Ghana")
    await I.seeContent()
  })
})
