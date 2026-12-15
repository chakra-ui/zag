import { EditableModel } from "@zag-js/testing/playwright"
import { test } from "../_test"

let I: EditableModel

test.describe("editable", () => {
  test.beforeEach(async ({ page }) => {
    I = new EditableModel({ page })
    await page.goto("/editable/basic")
  })

  test("should have no accessibility violation", async () => {
    await I.checkAccessibility()
  })

  test("input should have an accessible name", async () => {
    await I.clickPreview()
    await I.seeInputIsFocused()
    await I.seeInputLabel("Display name")
  })

  test("on click, input should be visible and focus", async () => {
    await I.clickPreview()
    await I.seeInput()
    await I.seeInputIsFocused()
  })

  test("on click and esc, should retain current value", async () => {
    await I.clickPreview()
    await I.seeInputIsFocused()
    await I.pressKey("Escape")
    await I.seeInputValue("Hello World")
  })

  test("fillInput replaces the text and typeInInput adds to it", async () => {
    await I.clickPreview()
    await I.fillInput("Naruto")
    await I.seeInputValue("Naruto")
    await I.typeInInput(" Uzumaki")
    await I.seeInputValue("Naruto Uzumaki")
    await I.pressKey("Enter")
    await I.seePreviewText("Naruto Uzumaki")
  })

  test("on type, should commit input value", async () => {
    await I.clickPreview()
    await I.seeInputIsFocused()

    await I.type("Naruto")
    await I.pressKey("Enter")

    await I.seePreviewText("Naruto")
    await I.dontSeeInput()
  })

  test("on type and esc, should revert value", async () => {
    await I.clickPreview()
    await I.seeInputIsFocused()

    await I.type("Naruto")
    await I.pressKey("Escape")

    await I.seePreviewText("Hello World")
    await I.dontSeeInput()
  })

  test("on type and esc, should revert to an empty value", async () => {
    await I.clickPreview()
    await I.seeInputIsFocused()
    await I.pressKey("Backspace")
    await I.pressKey("Enter")
    await I.seePreviewText("")

    // an empty preview has no size to click
    await I.pressKey("Enter")
    await I.seeInputIsFocused()
    await I.type("Naruto")
    await I.pressKey("Escape")

    await I.seePreviewText("")
    await I.dontSeeInput()
  })

  test("on type and click submit, should commit value", async ({ ui }) => {
    await I.clickPreview()
    await I.seeInputIsFocused()

    await I.type("Naruto")
    await ui.clickButton("Save")

    await I.seePreviewText("Naruto")
  })

  test("on type and click outside, should commit value", async () => {
    await I.clickPreview()
    await I.seeInputIsFocused()

    await I.type("Naruto")
    await I.clickOutside()

    await I.seePreviewText("Naruto")
  })

  test("[activationMode=dblclick] on dblclick and esc, should retain current value", async ({ controls }) => {
    await controls.select("activationMode", "dblclick")
    await I.doubleClickPreview()
    await I.pressKey("Escape")
    await I.seePreviewText("Hello World")
  })

  test("F2 on the preview should enter edit mode", async () => {
    await I.focusPreview()
    await I.pressKey("F2")
    await I.seeInputIsFocused()
  })

  test("on esc, focus should return to the preview", async () => {
    await I.clickPreview()
    await I.seeInputIsFocused()
    await I.pressKey("Escape")
    await I.seePreviewIsFocused()
  })

  test("on click edit, should enter edit mode", async ({ ui }) => {
    await ui.clickButton("Edit")
    await I.seeInput()
    await I.seeInputIsFocused()
  })

  test("revert value after repeated full deletion", async ({ ui }) => {
    await I.clickPreview()
    await I.seeInputIsFocused()
    await I.seeInputValue("Hello World")
    await I.pressKey("Backspace")
    await ui.clickButton("Cancel")
    await I.seePreviewText("Hello World")

    await I.clickPreview()
    await I.seeInputIsFocused()
    await I.seeInputValue("Hello World")
    await I.pressKey("Backspace")
    await ui.clickButton("Cancel")
    await I.seePreviewText("Hello World")

    await I.clickPreview()
    await I.seeInputIsFocused()
    await I.seeInputValue("Hello World")
    await I.pressKey("Backspace")
    await ui.clickButton("Cancel")
    await I.seePreviewText("Hello World")
  })
})
