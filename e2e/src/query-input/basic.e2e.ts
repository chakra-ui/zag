import { QueryInputModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: QueryInputModel

test.describe("query-input", () => {
  test.beforeEach(async ({ page }) => {
    I = new QueryInputModel({ page })
    await page.goto("/query-input/basic")
  })

  test("has no accessibility violations", async () => {
    await I.checkAccessibility()
  })

  test("focus shows the filters", async () => {
    await I.clickInput()
    await I.seeContent()
    await I.seeItems(["is", "author", "label", "comments", "created", "draft"])
  })

  test("typing narrows the filters", async () => {
    await I.clickInput()
    await I.type("au")
    await I.seeItems(["author"])
  })
})
