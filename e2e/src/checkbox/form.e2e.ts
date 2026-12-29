import { CheckboxModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let newsletter: CheckboxModel
let terms: CheckboxModel

const error = "You need to accept the terms to continue."

test.describe("checkbox / form", () => {
  test.beforeEach(async ({ page }) => {
    newsletter = new CheckboxModel({ page, text: "Subscribe to the weekly newsletter" })
    terms = new CheckboxModel({ page, text: "I agree to the terms" })
    await page.goto("/checkbox/form")
  })

  test("submits the value of each checked checkbox", async ({ ui }) => {
    await terms.check()

    await ui.clickButton("Submit")
    await ui.see('{"newsletter":"weekly","terms":"on"}')
  })

  test("leaves an unchecked checkbox out of the form", async ({ ui }) => {
    await newsletter.uncheck()
    await terms.check()

    await ui.clickButton("Submit")
    await ui.see('{"terms":"on"}')
  })

  test("is invalid until the required checkbox is checked", async ({ ui }) => {
    await terms.dontSeeIsInvalid()

    await ui.clickButton("Submit")
    await terms.seeIsInvalid()
    await ui.see(error)

    await terms.check()
    await terms.dontSeeIsInvalid()
    await ui.dontSee(error)
  })

  test("Enter submits the form without toggling", async ({ ui }) => {
    await terms.focus()

    await terms.pressKey("Enter")
    await ui.see(error)
    await terms.seeIsUnchecked()
  })
})
