import { AutoresizeModel } from "../../models/autoresize.model"
import { expect, test, type Page } from "../../_test"

let I: AutoresizeModel

const goto = (page: Page, url: string) => page.goto(url, { waitUntil: "networkidle" })

const seeStateValue = (page: Page, value: string) => expect(page.getByTestId("value")).toHaveText(JSON.stringify(value))

test.describe("autoresize / controlled", () => {
  test.beforeEach(async ({ page }) => {
    I = new AutoresizeModel({ page })
    await goto(page, "/autoresize/controlled")
  })

  test("should sync typed value to state", async ({ page }) => {
    await I.clickTextarea()
    await I.seeTextareaIsFocused()
    await I.type("hello")

    await I.seeValue("hello")
    await seeStateValue(page, "hello")
  })

  test("should sync pasted value to state", async ({ page }) => {
    await I.clickTextarea()
    await I.seeTextareaIsFocused()
    await I.paste("pasted text")

    await I.seeValue("pasted text")
    await seeStateValue(page, "pasted text")
  })

  test("should update value after clear and retype same character", async ({ page, ui }) => {
    await I.clickTextarea()
    await I.seeTextareaIsFocused()
    await I.type("a")
    await seeStateValue(page, "a")

    await ui.clickButton("Clear the field")
    await I.seeValue("")
    await seeStateValue(page, "")

    await I.clickTextarea()
    await I.seeTextareaIsFocused()
    await I.type("a")

    await I.seeValue("a")
    await seeStateValue(page, "a")
  })

  test("should update value after clear and paste same text", async ({ page, ui }) => {
    await I.clickTextarea()
    await I.seeTextareaIsFocused()
    await I.paste("a")
    await seeStateValue(page, "a")

    await ui.clickButton("Clear the field")
    await I.seeValue("")
    await seeStateValue(page, "")

    await I.clickTextarea()
    await I.seeTextareaIsFocused()
    await I.paste("a")

    await I.seeValue("a")
    await seeStateValue(page, "a")
  })

  test("shrinks back when the state is cleared", async ({ ui }) => {
    const emptyHeight = await I.grabHeight()

    await I.focusTextarea()
    await I.type("one\ntwo\nthree\nfour")
    await I.seeIsTallerThan({ px: emptyHeight })

    await ui.clickButton("Clear the field")
    await I.seeHeight({ px: emptyHeight })
  })
})
