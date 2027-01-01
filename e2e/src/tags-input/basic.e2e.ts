import { TagsInputModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"
import { hideElement } from "../../_utils"

/** Adds a tag through the input, which then clears and keeps focus */
async function addTag(value: string) {
  await I.addItem(value)
  await I.seeInputValue("")
  await I.seeInputIsFocused()
}

let I: TagsInputModel

test.describe("tags-input", () => {
  test.beforeEach(async ({ page }) => {
    I = new TagsInputModel({ page })
    await page.goto("/tags-input/basic")
  })

  test("clicking the label focuses the input", async () => {
    await I.clickLabel()
    await I.seeInputIsFocused()
  })

  test("the label gets `data-focus` while the input is focused", async () => {
    await I.dontSeeLabelIsFocused()
    await I.focusInput()
    await I.seeLabelIsFocused()
    await I.clickOutside()
    await I.dontSeeLabelIsFocused()
  })

  test("the input gets `data-disabled` when disabled", async ({ controls }) => {
    await I.dontSeeInputIsDisabled()
    await controls.bool("disabled")
    await I.seeInputIsDisabled()
  })

  test("disabled while focused: stops looking focused and keeps the typed text", async ({ controls }) => {
    await I.focusInput()
    await I.pressKey("S")
    await I.seeLabelIsFocused()

    await controls.bool("disabled")
    await I.seeInputIsDisabled()
    await I.dontSeeLabelIsFocused()
    await I.seeInputValue("S")
  })

  test("should add new tag value", async () => {
    await addTag("Svelte")
    await I.seeItem("Svelte")
    await I.seeInputValue("")
    await I.seeInputIsFocused()
  })

  test("when input is empty backspace highlights the last tag", async () => {
    await I.focusInput()
    await I.pressKey("Backspace")
    await I.seeItemIsHighlighted("Vue")
  })

  test("deletes tag with backspace when input value is empty", async () => {
    await addTag("Svelte")

    await I.pressKey("Backspace")
    await I.seeItemIsHighlighted("Svelte")

    await I.pressKey("Backspace")
    await I.dontSeeItem("Svelte")

    await I.seeInputIsFocused()
  })

  test("arrow keys skip a tag the page hides", async ({ page }) => {
    await hideElement(page.locator("[data-tags-input-item]", { hasText: "Vue" }))
    await I.focusInput()
    await I.pressKey("ArrowLeft")
    await I.seeItemIsHighlighted("React")
  })

  test("delete tag with delete key, show allow keyboard navigation", async () => {
    await I.focusInput()
    await I.pressKey("ArrowLeft")
    await I.pressKey("Delete")

    await I.seeInputIsFocused()
    await I.dontSeeItem("Vue")

    await I.pressKey("ArrowLeft")
    await I.seeItemIsHighlighted("React")
  })

  test("delete tag with pointer, show allow keyboard navigation", async () => {
    await I.clickItemRemoveTrigger("Vue", { force: true })

    await I.seeInputIsFocused()
    await I.dontSeeItem("Vue")

    await I.pressKey("ArrowLeft")
    await I.seeItemIsHighlighted("React")
  })

  test("when tag is empty + no visible tags + enter pressed, should not enter editing state", async () => {
    await I.focusInput()

    await I.pressKey("Backspace", 2)
    await I.pressKey("Backspace", 2)

    await I.pressKey("Enter")

    await addTag("Svelte")
    await I.seeItem("Svelte")

    await I.seeInputValue("")
    await I.seeInputIsFocused()
  })

  test("should navigate tags with arrow keys", async () => {
    await addTag("Svelte")
    await I.seeItem("Svelte")

    await addTag("Solid")
    await I.seeItem("Solid")

    await I.pressKey("ArrowLeft")
    await I.seeItemIsHighlighted("Solid")

    await I.pressKey("ArrowLeft", 2)
    await I.seeItemIsHighlighted("Vue")

    await I.pressKey("ArrowRight")
    await I.seeItemIsHighlighted("Svelte")
  })

  test("should clear focused tag on blur", async () => {
    await addTag("Svelte")
    await addTag("Solid")

    await I.pressKey("ArrowLeft")
    await I.seeItemIsHighlighted("Solid")

    await I.clickOutside()
    await I.dontSeeHighlightedItem()
  })

  test("removes tag on close button click", async () => {
    await I.clickItemRemoveTrigger("Vue", { force: true })
    await I.dontSeeItem("Vue")
    await I.seeInputIsFocused()
  })

  test("pressing enter on a highlighted tag does not enter edit mode by default", async () => {
    await I.focusInput()
    await I.pressKey("ArrowLeft")
    await I.seeItemIsHighlighted("Vue")

    await I.pressKey("Enter")
    await I.dontSeeItemInput("Vue")
  })

  test("clears highlighted tag on escape press", async () => {
    await addTag("Svelte")
    await I.pressKey("ArrowLeft")
    await I.pressKey("Escape")
    await I.dontSeeHighlightedItem()
  })

  test("delete + backspace interaction", async () => {
    await addTag("Svelte")
    await addTag("Angular")

    await I.clickItem("Vue")

    await I.pressKey("Delete")
    await I.seeItemIsHighlighted("Svelte")
    await I.dontSeeItem("Vue")

    await I.pressKey("Delete")
    await I.seeItemIsHighlighted("Angular")
    await I.dontSeeItem("Svelte")

    await I.pressKey("Delete")
    await I.dontSeeItem("Angular")
    await I.dontSeeHighlightedItem()

    await I.pressKey("Backspace")
    await I.seeItemIsHighlighted("React")

    await I.pressKey("Backspace")
    await I.dontSeeItem("React")

    await I.dontSeeHighlightedItem()
  })

  test("[addOnPaste: false] pasting should work every time", async () => {
    await I.focusInput()
    await I.paste("Svelte")
    await I.seeInputValue("Svelte")

    await I.pressKey("Enter")
    await I.seeItem("Svelte")

    await I.pressKey("Backspace", 2)

    await I.focusInput()
    await I.paste("Svelte")
    await I.seeInputValue("Svelte")

    await I.pressKey("Enter")
    await I.seeItem("Svelte")
  })

  test("[addOnPaste: false] pasting + enter should work", async () => {
    await I.focusInput()
    await I.paste("Svelte")
    await I.pressKey("Enter")
    await I.seeItem("Svelte")
  })

  test("[allowDuplicates: false] a duplicate tag is rejected and its text kept", async () => {
    await I.focusInput()
    await I.type("React")
    await I.pressKey("Enter")

    await I.seeNumberOfItems(1, { value: "React" })
    await I.seeInputValue("React")
  })

  test("[allowDuplicates: true] adding duplicate tags should keep all values", async ({ controls }) => {
    await controls.bool("allowDuplicates", true)
    await addTag("React")
    await addTag("React")

    await I.seeNumberOfItems(3, { value: "React" })
  })

  test("[addOnPaste: true] pasting should add tags", async ({ controls }) => {
    await controls.bool("addOnPaste", true)

    await I.focusInput()
    await I.paste("Github, Jenkins")
    await I.seeItem("Github")
    await I.seeItem("Jenkins")
  })

  test("[addOnPaste: true] pasting skips empty segments and duplicates", async ({ controls }) => {
    await controls.bool("addOnPaste", true)

    await I.focusInput()
    await I.paste("Svelte,, ,Vue,")
    await I.seeItem("Svelte")
    await I.seeNumberOfItems(1, { value: "Vue" })
    await I.seeNumberOfItems(3)
    await I.seeInputValue("")
  })

  test("[addOnPaste: true] pasting stops at max", async ({ controls }) => {
    await controls.bool("addOnPaste", true)

    // max is 6 and two tags exist
    await I.focusInput()
    await I.paste("Svelte,Solid,Angular,Ember,Lit")
    await I.seeItem("Ember")
    await I.dontSeeItem("Lit")
    await I.seeNumberOfItems(6)
  })

  test("[addOnPaste: true] when input is empty, should work", async ({ controls }) => {
    await controls.bool("addOnPaste", true)

    // clear input
    await I.pressKey("Backspace", 2)
    await I.pressKey("Backspace", 2)

    // paste
    await I.focusInput()
    await I.paste("Github")
    await I.seeItem("Github")
  })

  test("[allowDuplicates: false][addOnPaste: true] paste should dedupe values", async ({ controls }) => {
    await controls.bool("addOnPaste", true)

    await I.focusInput()
    await I.paste("React, React")
    await I.seeNumberOfItems(1, { value: "React" })
  })

  test("[allowDuplicates: true][addOnPaste: true] paste should keep duplicates", async ({ controls }) => {
    await controls.bool("allowDuplicates", true)
    await controls.bool("addOnPaste", true)

    await I.focusInput()
    await I.paste("React, React")
    await I.seeNumberOfItems(3, { value: "React" })
  })

  test("should unselect highlighted tag when clicking in the input", async () => {
    await I.focusInput()
    await I.type("Type any text")
    await I.pressKey("ArrowLeft", 12)
    await I.pressKey("Backspace", 2)

    await I.seeItemIsHighlighted("Vue")
    await I.clickControl()
    await I.pressKey("Backspace", 1)

    await I.dontSeeHighlightedItem()
  })

  test("tabbing out of input should clear highlighted tag", async () => {
    await I.focusInput()

    await I.pressKey("ArrowLeft")
    await I.seeItemIsHighlighted("Vue")

    await I.pressKey("Tab")
    await I.dontSeeHighlightedItem()
  })

  test("clear trigger should clear tags", async () => {
    await addTag("Svelte")
    await I.seeItem("Svelte")
    await addTag("Solid")
    await I.seeItem("Solid")

    await I.clickClearTrigger({ force: true })
    await I.seeNumberOfItems(0)

    await I.seeInputIsFocused()
  })
})
