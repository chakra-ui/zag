import { QueryInputModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: QueryInputModel

test.describe("query-input / tokens", () => {
  test.beforeEach(async ({ page }) => {
    I = new QueryInputModel({ page })
    await page.goto("/query-input/basic")
  })

  test("highlights keys and values", async () => {
    await I.clickInput()
    await I.type("is:open")
    await I.seeToken("is:", { type: "key" })
    await I.seeToken("open", { type: "value" })
  })

  test("marks unknown filters invalid", async () => {
    await I.clickInput()
    await I.type("nope:x")
    await I.seeTokenIsInvalid("nope:")
  })
})
