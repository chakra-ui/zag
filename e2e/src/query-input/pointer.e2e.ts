import { QueryInputModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: QueryInputModel

test.describe("query-input / pointer", () => {
  test.beforeEach(async ({ page }) => {
    I = new QueryInputModel({ page })
    await page.goto("/query-input/basic")
  })

  test("clicking a suggestion inserts it and keeps focus", async () => {
    await I.clickInput()
    await I.clickItem("author")
    await I.seeInputValue("author:")
    await I.seeInputIsFocused()
  })

  test("the clear trigger empties the input and keeps focus", async () => {
    await I.clickInput()
    await I.type("is:open")
    await I.clickClearTrigger()
    await I.seeInputValue("")
    await I.seeInputIsFocused()
  })
})
