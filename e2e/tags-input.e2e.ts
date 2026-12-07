import { expect, test } from "./_test"
import { TagsInputModel } from "./models/tags-input.model"

let I: TagsInputModel

test.describe("tags-input", () => {
  test.beforeEach(async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"])
    I = new TagsInputModel(page)
    await I.goto()
  })

  test("should add new tag value", async () => {
    await I.addTag("Svelte")
    await I.seeTag("Svelte")
    await I.seeInputHasValue("")
    await I.seeInputIsFocused()
  })

  test("when input is empty backspace highlights the last tag", async () => {
    await I.focusInput()
    await I.pressKey("Backspace")
    await I.seeTagIsHighlighted("Vue")
  })

  test("deletes tag with backspace when input value is empty", async () => {
    await I.addTag("Svelte")

    await I.pressKey("Backspace")
    await I.seeTagIsHighlighted("Svelte")

    await I.pressKey("Backspace")
    await I.dontSeeTag("Svelte")

    await I.seeInputIsFocused()
  })

  test("delete tag with delete key, show allow keyboard navigation", async () => {
    await I.focusInput()
    await I.pressKey("ArrowLeft")
    await I.pressKey("Delete")

    await I.seeInputIsFocused()
    await I.dontSeeTag("Vue")

    await I.pressKey("ArrowLeft")
    await I.seeTagIsHighlighted("React")
  })

  test("delete tag with pointer, show allow keyboard navigation", async () => {
    await I.clickTagClose("Vue")

    await I.seeInputIsFocused()
    await I.dontSeeTag("Vue")

    await I.pressKey("ArrowLeft")
    await I.seeTagIsHighlighted("React")
  })

  test("when tag is empty + no visible tags + enter pressed, should not enter editing state", async () => {
    await I.focusInput()

    await I.deleteLastTag()
    await I.deleteLastTag()

    await I.pressKey("Enter")

    await I.addTag("Svelte")
    await I.seeTag("Svelte")

    await I.seeInputHasValue("")
    await I.seeInputIsFocused()
  })

  test("should navigate tags with arrow keys", async () => {
    await I.addTag("Svelte")
    await I.seeTag("Svelte")

    await I.addTag("Solid")
    await I.seeTag("Solid")

    await I.pressKey("ArrowLeft")
    await I.seeTagIsHighlighted("Solid")

    await I.pressKey("ArrowLeft", 2)
    await I.seeTagIsHighlighted("Vue")

    await I.pressKey("ArrowRight")
    await I.seeTagIsHighlighted("Svelte")
  })

  test("should clear focused tag on blur", async () => {
    await I.addTag("Svelte")
    await I.addTag("Solid")

    await I.pressKey("ArrowLeft")
    await I.seeTagIsHighlighted("Solid")

    await I.clickOutside()
    await I.seeNoHighlightedTag()
  })

  test("removes tag on close button click", async () => {
    await I.clickTagClose("Vue")
    await I.dontSeeTag("Vue")
    await I.seeInputIsFocused()
  })

  test("pressing enter on a highlighted tag does not enter edit mode by default", async () => {
    await I.focusInput()
    await I.pressKey("ArrowLeft")
    await I.seeTagIsHighlighted("Vue")

    await I.pressKey("Enter")
    await I.dontSeeTagInput("Vue")
  })

  test("clears highlighted tag on escape press", async () => {
    await I.addTag("Svelte")
    await I.pressKey("ArrowLeft")
    await I.pressKey("Escape")
    await I.seeNoHighlightedTag()
  })

  test("delete + backspace interaction", async () => {
    await I.addTag("Svelte")
    await I.addTag("Angular")

    await I.clickTag("Vue")

    await I.pressKey("Delete")
    await I.seeTagIsHighlighted("Svelte")
    await I.dontSeeTag("Vue")

    await I.pressKey("Delete")
    await I.seeTagIsHighlighted("Angular")
    await I.dontSeeTag("Svelte")

    await I.pressKey("Delete")
    await I.dontSeeTag("Angular")
    await I.seeNoHighlightedTag()

    await I.pressKey("Backspace")
    await I.seeTagIsHighlighted("React")

    await I.pressKey("Backspace")
    await I.dontSeeTag("React")

    await I.seeNoHighlightedTag()
  })

  test("[addOnPaste: false] pasting should work every time", async () => {
    await I.paste("Svelte")
    await I.seeInputHasValue("Svelte")

    await I.pressKey("Enter")
    await I.seeTag("Svelte")

    await I.pressKey("Backspace", 2)

    await I.paste("Svelte")
    await I.seeInputHasValue("Svelte")

    await I.pressKey("Enter")
    await I.seeTag("Svelte")
  })

  test("[addOnPaste: false] pasting + enter should work", async () => {
    await I.paste("Svelte")
    await I.pressKey("Enter")
    await I.seeTag("Svelte")
  })

  test("[allowDuplicates: false] a duplicate tag is rejected and its text kept", async () => {
    await I.focusInput()
    await I.type("React")
    await I.pressKey("Enter")

    await expect(I.getTag("React")).toHaveCount(1)
    await I.seeInputHasValue("React")
  })

  test("[allowDuplicates: true] adding duplicate tags should keep all values", async () => {
    await I.controls.bool("allowDuplicates", true)
    await I.addTag("React")
    await I.addTag("React")

    await expect(I.getTag("React")).toHaveCount(3)
  })

  test("[addOnPaste: true] pasting should add tags", async () => {
    await I.controls.bool("addOnPaste", true)

    await I.paste("Github, Jenkins")
    await I.seeTag("Github")
    await I.seeTag("Jenkins")
  })

  test("[addOnPaste: true] pasting skips empty segments and duplicates", async () => {
    await I.controls.bool("addOnPaste", true)

    await I.paste("Svelte,, ,Vue,")
    await I.seeTag("Svelte")
    await expect(I.getTag("Vue")).toHaveCount(1)
    await expect(I.getTagElements()).toHaveCount(3)
    await I.seeInputHasValue("")
  })

  test("[addOnPaste: true] pasting stops at max", async () => {
    await I.controls.bool("addOnPaste", true)

    // max is 6 and two tags exist
    await I.paste("Svelte,Solid,Angular,Ember,Lit")
    await I.seeTag("Ember")
    await I.dontSeeTag("Lit")
    await expect(I.getTagElements()).toHaveCount(6)
  })

  test("[addOnPaste: true] when input is empty, should work", async () => {
    await I.controls.bool("addOnPaste", true)

    // clear input
    await I.deleteLastTag()
    await I.deleteLastTag()

    // paste
    await I.paste("Github")
    await I.seeTag("Github")
  })

  test("[allowDuplicates: false][addOnPaste: true] paste should dedupe values", async () => {
    await I.controls.bool("addOnPaste", true)

    await I.paste("React, React")
    await expect(I.getTag("React")).toHaveCount(1)
  })

  test("[allowDuplicates: true][addOnPaste: true] paste should keep duplicates", async () => {
    await I.controls.bool("allowDuplicates", true)
    await I.controls.bool("addOnPaste", true)

    await I.paste("React, React")
    await expect(I.getTag("React")).toHaveCount(3)
  })

  test("should unselect highlighted tag when clicking in the input", async () => {
    await I.focusInput()
    await I.type("Type any text")
    await I.pressKey("ArrowLeft", 12)
    await I.pressKey("Backspace", 2)

    await I.seeTagIsHighlighted("Vue")
    await I.clickControl()
    await I.pressKey("Backspace", 1)

    await I.seeNoHighlightedTag()
  })

  test("tabbing out of input should clear highlighted tag", async () => {
    await I.focusInput()

    await I.pressKey("ArrowLeft")
    await I.seeTagIsHighlighted("Vue")

    await I.pressKey("Tab")
    await I.seeNoHighlightedTag()
  })

  test("clear trigger should clear tags", async () => {
    await I.addTag("Svelte")
    await I.seeTag("Svelte")
    await I.addTag("Solid")
    await I.seeTag("Solid")

    await I.clickClearTrigger()
    await I.seeNoTags()

    await I.seeInputIsFocused()
  })
})

test.describe("tags-input / editable", () => {
  test.beforeEach(async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"])
    I = new TagsInputModel(page)
    await I.goto("/tags-input/editable")
  })

  test("delete tag by clearing its content and hit enter", async () => {
    await I.focusInput()
    await I.pressKey("ArrowLeft")
    await I.pressKey("Enter")
    await I.seeTagInputIsFocused("Vue")

    await I.pressKey("Backspace")
    await I.pressKey("Enter")

    await I.seeInputIsFocused()
    await I.dontSeeTag("Vue")
  })

  test("edit tag with enter key", async () => {
    await I.addTag("Svelte")
    await I.addTag("Solid")

    await I.pressKey("ArrowLeft", 2)
    await I.seeTagIsHighlighted("Svelte")

    await I.pressKey("Enter")
    await I.seeTagInputIsFocused("Svelte")
    await I.editTag("Jenkins")

    await I.seeTag("Jenkins")
    await I.dontSeeTagInput("Jenkins")

    await I.seeInputIsFocused()
  })

  test("edit with double click", async () => {
    await I.addTag("Svelte")
    await I.doubleClickTag("Svelte")

    await I.seeTagInputIsFocused("Svelte")
    await I.editTag("Jenkins")

    await I.seeTag("Jenkins")
    await I.dontSeeTagInput("Jenkins")
  })

  test("[allowDuplicates: false] editing should not create duplicates", async () => {
    await I.focusInput()
    await I.pressKey("ArrowLeft")
    await I.seeTagIsHighlighted("Vue")
    await I.pressKey("Enter")
    await I.seeTagInputIsFocused("Vue")
    await I.editTag("React")

    await expect(I.getTag("React")).toHaveCount(1)
    await expect(I.getTag("Vue")).toHaveCount(1)
  })

  test("[allowDuplicates: true] editing can create duplicates", async () => {
    await I.controls.bool("allowDuplicates", true)

    await I.focusInput()
    await I.pressKey("ArrowLeft")
    await I.seeTagIsHighlighted("Vue")
    await I.pressKey("Enter")
    await I.seeTagInputIsFocused("Vue")
    await I.editTag("React")

    await expect(I.getTag("React")).toHaveCount(2)
    await expect(I.getTag("Vue")).toHaveCount(0)
  })
})

test.describe("tags-input / form", () => {
  test.beforeEach(async ({ page }) => {
    I = new TagsInputModel(page)
    await I.goto("/tags-input/form")
  })

  test("native submit reflects tags added after mount", async () => {
    await I.addTag("Svelte")
    await I.clickButton("Submit")
    await I.seeTextValue("[data-testid=last-submit]", "React, Vue, Svelte")
  })

  test("native submit reflects tags removed after mount", async () => {
    await I.clickTagClose("Vue")
    await I.dontSeeTag("Vue")
    await I.clickButton("Submit")
    await I.seeTextValue("[data-testid=last-submit]", "React")
  })

  test("native submit reflects cleared tags", async () => {
    await I.clickClearTrigger()
    await I.seeNoTags()
    await I.clickButton("Submit")
    await I.seeTextValue("[data-testid=last-submit]", "")
  })
})

test.describe("tags-input [highlight frame]", () => {
  test.beforeEach(async ({ page }) => {
    I = new TagsInputModel(page)
    await page.clock.install()
    await I.goto()
    const now = await page.evaluate(() => Date.now())
    await page.clock.pauseAt(now + 60_000)
  })

  test("Escape right after deleting the first tag should not highlight the next tag", async ({ page }) => {
    await I.focusInput()
    await I.pressKey("ArrowLeft", 2)
    await I.seeTagIsHighlighted("React")

    await page.keyboard.press("Backspace")
    await page.keyboard.press("Escape")
    await page.clock.runFor(32)
    await I.seeNoHighlightedTag()

    await page.keyboard.press("Delete")
    await I.seeTag("Vue")
  })
})

test.describe("tags-input / editable [highlight frame]", () => {
  test.beforeEach(async ({ page }) => {
    I = new TagsInputModel(page)
    await page.clock.install()
    await I.goto("/tags-input/editable")
    const now = await page.evaluate(() => Date.now())
    await page.clock.pauseAt(now + 60_000)
  })

  test("leaving right after editing a tag should not refocus the input", async ({ page }) => {
    await I.doubleClickTag("React")
    await page.clock.runFor(32)
    await I.seeTagInputIsFocused("React")
    await page.keyboard.press("End")
    await I.type("JS")
    await page.keyboard.press("Enter")
    await page.keyboard.press("Shift+Tab")

    await page.clock.runFor(32)
    await I.seeTag("ReactJS")
    await expect(page.locator("[data-testid=input]")).not.toBeFocused()
  })
})

test.describe("tags-input / validate", () => {
  test.beforeEach(async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"])
    I = new TagsInputModel(page)
    await I.goto("/tags-input/validate")
  })

  test("pasting validates each tag", async () => {
    await I.paste("svelte,React,solid")
    await expect(I.getTagElements()).toHaveText(["react", "vue", "svelte", "solid"])
    await I.seeInputHasValue("")
    await I.see("Invalid: React")
  })

  test("pasting only invalid tags keeps the text", async () => {
    await I.paste("React,Vue")
    await expect(I.getTagElements()).toHaveText(["react", "vue"])
    await I.seeInputHasValue("React,Vue")
    await I.see("Invalid: React, Vue")
  })
})

test.describe("tags-input / sortable", () => {
  test.beforeEach(async ({ page }) => {
    I = new TagsInputModel(page)
    await I.goto("/tags-input/sortable")
  })

  test("moves the highlighted tag with alt + arrow keys and keeps focus in the input", async () => {
    await I.focusInput()
    await I.pressKey("ArrowLeft")
    await I.seeHighlightedTagText("Ship")

    await I.pressKey("Alt+ArrowLeft")
    await I.seeTagOrder(["Design", "Build", "Ship", "Test"])
    await I.seeHighlightedTagText("Ship")
    await I.seeInputIsFocused()
  })
})
