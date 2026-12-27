import { TagsInputModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../_test"
import { hideElement } from "../_utils"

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

async function paste(page: Page, value: string) {
  await I.focusInput()
  await page.evaluate((value) => navigator.clipboard.writeText(value), value)
  await I.pressKey("ControlOrMeta+V")
}

const label = (page: Page) => page.locator("[data-tags-input-label]")
const input = (page: Page) => page.locator("[data-tags-input-input]")

let I: TagsInputModel

test.describe("tags-input", () => {
  test.beforeEach(async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"])
    I = new TagsInputModel({ page })
    await page.goto("/tags-input/basic")
  })

  test("clicking the label focuses the input", async () => {
    await I.clickLabel()
    await I.seeInputIsFocused()
  })

  test("the label gets `data-focus` while the input is focused", async ({ page }) => {
    await expect(label(page)).not.toHaveAttribute("data-focus")
    await I.focusInput()
    await expect(label(page)).toHaveAttribute("data-focus", "")
    await I.clickOutside()
    await expect(label(page)).not.toHaveAttribute("data-focus")
  })

  test("the input gets `data-disabled` when disabled", async ({ page, controls }) => {
    await expect(input(page)).not.toHaveAttribute("data-disabled")
    await controls.bool("disabled")
    await expect(input(page)).toHaveAttribute("data-disabled", "")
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

  test("[addOnPaste: false] pasting should work every time", async ({ page }) => {
    await paste(page, "Svelte")
    await I.seeInputValue("Svelte")

    await I.pressKey("Enter")
    await I.seeItem("Svelte")

    await I.pressKey("Backspace", 2)

    await paste(page, "Svelte")
    await I.seeInputValue("Svelte")

    await I.pressKey("Enter")
    await I.seeItem("Svelte")
  })

  test("[addOnPaste: false] pasting + enter should work", async ({ page }) => {
    await paste(page, "Svelte")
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

  test("[addOnPaste: true] pasting should add tags", async ({ page, controls }) => {
    await controls.bool("addOnPaste", true)

    await paste(page, "Github, Jenkins")
    await I.seeItem("Github")
    await I.seeItem("Jenkins")
  })

  test("[addOnPaste: true] pasting skips empty segments and duplicates", async ({ page, controls }) => {
    await controls.bool("addOnPaste", true)

    await paste(page, "Svelte,, ,Vue,")
    await I.seeItem("Svelte")
    await I.seeNumberOfItems(1, { value: "Vue" })
    await I.seeNumberOfItems(3)
    await I.seeInputValue("")
  })

  test("[addOnPaste: true] pasting stops at max", async ({ page, controls }) => {
    await controls.bool("addOnPaste", true)

    // max is 6 and two tags exist
    await paste(page, "Svelte,Solid,Angular,Ember,Lit")
    await I.seeItem("Ember")
    await I.dontSeeItem("Lit")
    await I.seeNumberOfItems(6)
  })

  test("[addOnPaste: true] when input is empty, should work", async ({ page, controls }) => {
    await controls.bool("addOnPaste", true)

    // clear input
    await I.pressKey("Backspace", 2)
    await I.pressKey("Backspace", 2)

    // paste
    await paste(page, "Github")
    await I.seeItem("Github")
  })

  test("[allowDuplicates: false][addOnPaste: true] paste should dedupe values", async ({ page, controls }) => {
    await controls.bool("addOnPaste", true)

    await paste(page, "React, React")
    await I.seeNumberOfItems(1, { value: "React" })
  })

  test("[allowDuplicates: true][addOnPaste: true] paste should keep duplicates", async ({ page, controls }) => {
    await controls.bool("allowDuplicates", true)
    await controls.bool("addOnPaste", true)

    await paste(page, "React, React")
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

test.describe("tags-input / editable", () => {
  test.beforeEach(async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"])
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

test.describe("tags-input / form", () => {
  test.beforeEach(async ({ page }) => {
    I = new TagsInputModel({ page })
    await page.goto("/tags-input/form")
  })

  test("native submit reflects tags added after mount", async ({ ui }) => {
    await addTag("Svelte")
    await ui.clickButton("Submit")
    await ui.seeTextValue("[data-testid=last-submit]", "React, Vue, Svelte")
  })

  test("native submit reflects tags removed after mount", async ({ ui }) => {
    await I.clickItemRemoveTrigger("Vue", { force: true })
    await I.dontSeeItem("Vue")
    await ui.clickButton("Submit")
    await ui.seeTextValue("[data-testid=last-submit]", "React")
  })

  test("native submit reflects cleared tags", async ({ ui }) => {
    await I.clickClearTrigger({ force: true })
    await I.seeNumberOfItems(0)
    await ui.clickButton("Submit")
    await ui.seeTextValue("[data-testid=last-submit]", "")
  })
})

test.describe("tags-input [highlight frame]", () => {
  test.beforeEach(async ({ page }) => {
    I = new TagsInputModel({ page })
    await page.clock.install()
    await page.goto("/tags-input/basic")
    const now = await page.evaluate(() => Date.now())
    await page.clock.pauseAt(now + 60_000)
  })

  test("Escape right after deleting the first tag should not highlight the next tag", async ({ page }) => {
    await I.focusInput()
    await I.pressKey("ArrowLeft", 2)
    await I.seeItemIsHighlighted("React")

    await page.keyboard.press("Backspace")
    await page.keyboard.press("Escape")
    await page.clock.runFor(32)
    await I.dontSeeHighlightedItem()

    await page.keyboard.press("Delete")
    await I.seeItem("Vue")
  })
})

test.describe("tags-input / editable [highlight frame]", () => {
  test.beforeEach(async ({ page }) => {
    I = new TagsInputModel({ page })
    await page.clock.install()
    await page.goto("/tags-input/editable")
    const now = await page.evaluate(() => Date.now())
    await page.clock.pauseAt(now + 60_000)
  })

  test("leaving right after editing a tag should not refocus the input", async ({ page }) => {
    await I.doubleClickItem("React")
    await page.clock.runFor(32)
    await I.seeItemInputIsFocused("React")
    await page.keyboard.press("End")
    await I.type("JS")
    await page.keyboard.press("Enter")
    await page.keyboard.press("Shift+Tab")

    await page.clock.runFor(32)
    await I.seeItem("ReactJS")
    await I.dontSeeInputIsFocused()
  })
})

test.describe("tags-input / validate", () => {
  test.beforeEach(async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"])
    I = new TagsInputModel({ page })
    await page.goto("/tags-input/validate")
  })

  test("pasting validates each tag", async ({ page, ui }) => {
    await paste(page, "svelte,React,solid")
    await I.seeItems(["react", "vue", "svelte", "solid"])
    await I.seeInputValue("")
    await ui.see("Invalid: React")
  })

  test("pasting only invalid tags keeps the text", async ({ page, ui }) => {
    await paste(page, "React,Vue")
    await I.seeItems(["react", "vue"])
    await I.seeInputValue("React,Vue")
    await ui.see("Invalid: React, Vue")
  })
})

test.describe("tags-input / sortable", () => {
  test.beforeEach(async ({ page }) => {
    I = new TagsInputModel({ page })
    await page.goto("/tags-input/sortable")
  })

  test("moves the highlighted tag with alt + arrow keys and keeps focus in the input", async () => {
    await I.focusInput()
    await I.pressKey("ArrowLeft")
    await I.seeHighlightedItem("Ship")

    await I.pressKey("Alt+ArrowLeft")
    await I.seeItems(["Design", "Build", "Ship", "Test"])
    await I.seeHighlightedItem("Ship")
    await I.seeInputIsFocused()
  })
})
