import { AccordionModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: AccordionModel

test.describe("accordion / controlled", () => {
  test.beforeEach(async ({ page }) => {
    I = new AccordionModel({ page })
    await page.goto("/accordion/controlled")
  })

  test("expand all and collapse all update every item", async ({ ui }) => {
    await ui.clickButton("Expand all")
    await I.seeAllItemsAreExpanded()

    await ui.clickButton("Collapse all")
    await I.dontSeeExpandedItem()
  })
})
