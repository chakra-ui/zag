import { GridListModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: GridListModel

test.describe("gridlist / nested buttons", () => {
  test.beforeEach(async ({ page }) => {
    I = new GridListModel({ page })
    await page.goto("/gridlist/basic")
  })

  test("clicking a button inside a row should not select the row", async () => {
    await I.clickItemButton("Sent", "Edit")
    await I.dontSeeItemIsSelected("Sent")
  })

  test("clicking the row itself should still select it", async () => {
    await I.clickItem("Sent")
    await I.seeItemIsSelected("Sent")
  })
})
