import { TagsInputModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

/** Adds a tag through the input, which then clears and keeps focus */
async function addTag(value: string) {
  await I.addItem(value)
  await I.seeInputValue("")
  await I.seeInputIsFocused()
}

/** Replaces the edited tag's text and commits it */
async function editTag(value: string) {
  await I.type(value)
  await I.pressKey("Enter")
  await I.seeInputIsFocused()
}

let I: TagsInputModel

test.describe("tags-input / editable", () => {
  test.beforeEach(async ({ page }) => {
    I = new TagsInputModel({ page })
    await page.goto("/tags-input/editable")
  })

  test("delete tag by clearing its content and hit enter", async () => {
    await I.focusInput()
    await I.pressKey("ArrowLeft")
    await I.pressKey("Enter")
    await I.seeItemInputIsFocused("Vue")

    await I.pressKey("Backspace")
    await I.pressKey("Enter")

    await I.seeInputIsFocused()
    await I.dontSeeItem("Vue")
  })

  test("edit tag with enter key", async () => {
    await addTag("Svelte")
    await addTag("Solid")

    await I.pressKey("ArrowLeft", 2)
    await I.seeItemIsHighlighted("Svelte")

    await I.pressKey("Enter")
    await I.seeItemInputIsFocused("Svelte")
    await editTag("Jenkins")

    await I.seeItem("Jenkins")
    await I.dontSeeItemInput("Jenkins")

    await I.seeInputIsFocused()
  })

  test("edit with double click", async () => {
    await addTag("Svelte")
    await I.doubleClickItem("Svelte")

    await I.seeItemInputIsFocused("Svelte")
    await editTag("Jenkins")

    await I.seeItem("Jenkins")
    await I.dontSeeItemInput("Jenkins")
  })

  test("[allowDuplicates: false] editing should not create duplicates", async () => {
    await I.focusInput()
    await I.pressKey("ArrowLeft")
    await I.seeItemIsHighlighted("Vue")
    await I.pressKey("Enter")
    await I.seeItemInputIsFocused("Vue")
    await editTag("React")

    await I.seeNumberOfItems(1, { value: "React" })
    await I.seeNumberOfItems(1, { value: "Vue" })
  })

  test("[allowDuplicates: true] editing can create duplicates", async ({ controls }) => {
    await controls.bool("allowDuplicates", true)

    await I.focusInput()
    await I.pressKey("ArrowLeft")
    await I.seeItemIsHighlighted("Vue")
    await I.pressKey("Enter")
    await I.seeItemInputIsFocused("Vue")
    await editTag("React")

    await I.seeNumberOfItems(2, { value: "React" })
    await I.seeNumberOfItems(0, { value: "Vue" })
  })
})
