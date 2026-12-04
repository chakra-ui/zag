import { test } from "./_test"
import { EditableModel } from "./models/editable.model"
import { repeat } from "./_utils"

let I: EditableModel

test.describe("editable", () => {
  test.beforeEach(async ({ page }) => {
    I = new EditableModel(page)
    await I.goto()
  })

  test("should have no accessibility violation", async () => {
    await I.checkAccessibility()
  })

  test("input should have an accessible name", async () => {
    await I.clickPreview()
    await I.seeInputHasAccessibleName("Display name")
  })

  test("on click, input should be visible and focus", async () => {
    await I.clickPreview()
    await I.seeInput()
    await I.seeInputIsFocused()
  })

  test("on click and esc, should retain current value", async () => {
    await I.clickPreview()
    await I.pressKey("Escape")
    await I.seeInputHasValue("Hello World")
  })

  test("on type, should commit input value", async () => {
    await I.clickPreview()

    await I.type("Naruto")
    await I.pressKey("Enter")

    await I.seePreviewHasText("Naruto")
    await I.dontSeeInput()
  })

  test("on type and esc, should revert value", async () => {
    await I.clickPreview()

    await I.type("Naruto")
    await I.pressKey("Escape")

    await I.seePreviewHasText("Hello World")
    await I.dontSeeInput()
  })

  test("on type and esc, should revert to an empty value", async () => {
    await I.clickPreview()
    await I.pressKey("Backspace")
    await I.pressKey("Enter")
    await I.seePreviewHasText("")

    await I.clickPreview()
    await I.type("Naruto")
    await I.pressKey("Escape")

    await I.seeInputHasValue("")
    await I.dontSeeInput()
  })

  test("on type and click submit, should commit value", async () => {
    await I.clickPreview()

    await I.type("Naruto")
    await I.clickSubmit()

    await I.seePreviewHasText("Naruto")
  })

  test("on type and click outside, should commit value", async () => {
    await I.clickPreview()

    await I.type("Naruto")
    await I.clickOutside()

    await I.seePreviewHasText("Naruto")
  })

  test("[activationMode=dblclick] on dblclick and esc, should retain current value", async () => {
    await I.controls.select("activationMode", "dblclick")
    await I.dblClickPreview()
    await I.pressKey("Escape")
    await I.seePreviewHasText("Hello World")
  })

  test("F2 on the preview should enter edit mode", async () => {
    await I.focusPreview()
    await I.pressKey("F2")
    await I.seeInputIsFocused()
  })

  test("on esc, focus should return to the preview", async () => {
    await I.clickPreview()
    await I.pressKey("Escape")
    await I.seePreviewIsFocused()
  })

  test("on click edit, should enter edit mode", async () => {
    await I.clickEdit()
    await I.seeInput()
    await I.seeInputIsFocused()
  })

  test("revert value after repeated full deletion", async () => {
    await repeat(3, async () => {
      await I.clickPreview()
      await I.seeInputHasValue("Hello World")
      await I.pressKey("Backspace")
      await I.clickCancel()
      await I.seePreviewHasText("Hello World")
    })
  })
})
