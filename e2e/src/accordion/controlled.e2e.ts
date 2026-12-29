import { AccordionModel } from "@zag-js/testing/playwright"
import { expect, test } from "../../_test"

let I: AccordionModel

test.describe("accordion / controlled", () => {
  test.beforeEach(async ({ page }) => {
    I = new AccordionModel({ page })
    await I.page.goto("/accordion/controlled")
  })

  test("expand all and collapse all update every item", async () => {
    await I.page.getByRole("button", { name: "Expand all" }).click()
    await expect.poll(() => I.grabExpandedItems()).toHaveLength(4)
    await I.page.getByRole("button", { name: "Collapse all" }).click()
    await expect.poll(() => I.grabExpandedItems()).toHaveLength(0)
  })
})
