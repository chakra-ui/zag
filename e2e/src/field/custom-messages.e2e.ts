import { FieldModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: FieldModel

test.describe("field / custom messages", () => {
  test.beforeEach(async ({ page }) => {
    I = new FieldModel({ page })
    await page.goto("/field/custom-messages")
  })

  test("maps native failures to custom messages per validity key", async () => {
    // dirty the field so valueMissing is no longer suppressed, then empty + blur (onBlur mode)
    await I.fillControl("a")
    await I.fillControl("")
    await I.blurControl()
    await I.seeError("Please enter your website URL.")
    await I.seeControlIsDescribedByError()

    await I.fillControl("not a url")
    await I.blurControl()
    await I.seeError("Enter a full URL, like https://example.com")
    await I.seeControlIsDescribedByError()

    await I.fillControl("https://example.com")
    await I.blurControl()
    await I.dontSeeError()
    await I.dontSeeControlIsDescribedByError()
  })
})
