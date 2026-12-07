import { test } from "./_test"
import { QueryInputModel } from "./models/query-input.model"

let I: QueryInputModel

test.describe("query-input", () => {
  test.beforeEach(async ({ page }) => {
    I = new QueryInputModel(page)
    await I.goto()
  })

  test("has no accessibility violations", async () => {
    await I.checkAccessibility()
  })

  test("focus shows the filters", async () => {
    await I.focusInput()
    await I.seeDropdown()
    await I.seeOptions(["is", "author", "label", "comments", "created", "draft"])
  })

  test("typing narrows the filters", async () => {
    await I.focusInput()
    await I.type("au")
    await I.seeOptions(["author"])
  })
})

test.describe("query-input / keyboard", () => {
  test.beforeEach(async ({ page }) => {
    I = new QueryInputModel(page)
    await I.goto()
  })

  test("Enter picks a filter, then its first value", async () => {
    await I.focusInput()
    await I.type("is")
    await I.pressKey("ArrowDown")
    await I.pressKey("Enter")
    await I.seeValue("is:")
    await I.seeHighlightedOption("open")

    await I.pressKey("Enter")
    await I.seeValue("is:open ")
    await I.dontSeeHighlightedOption()
  })

  test("Enter with nothing highlighted submits", async () => {
    await I.focusInput()
    await I.type("crash")
    await I.pressKey("Enter")
    await I.seeSubmitted("crash")
  })

  test("Escape closes the suggestions and keeps the text", async () => {
    await I.focusInput()
    await I.type("is:")
    await I.pressKey("Escape")
    await I.dontSeeDropdown()
    await I.seeValue("is:")
    await I.seeInputIsFocused()
  })

  test("undo reverts a picked suggestion", async () => {
    await I.focusInput()
    await I.type("bug i")
    await I.pressKey("ArrowDown")
    await I.pressKey("Enter")
    await I.seeValue("bug is:")
    await I.pressKey("ControlOrMeta+z")
    await I.seeValue("bug i")
  })

  test("suggestions follow the caret", async () => {
    await I.focusInput()
    await I.type("is:cl bug")
    await I.pressKey("ArrowLeft", 4)
    await I.seeOptions(["closed"])
  })
})

test.describe("query-input / pointer", () => {
  test.beforeEach(async ({ page }) => {
    I = new QueryInputModel(page)
    await I.goto()
  })

  test("clicking a suggestion inserts it and keeps focus", async () => {
    await I.focusInput()
    await I.clickOption("author")
    await I.seeValue("author:")
    await I.seeInputIsFocused()
  })

  test("the clear trigger empties the input and keeps focus", async () => {
    await I.focusInput()
    await I.type("is:open")
    await I.clickClearTrigger()
    await I.seeValue("")
    await I.seeInputIsFocused()
  })
})

test.describe("query-input / tokens", () => {
  test.beforeEach(async ({ page }) => {
    I = new QueryInputModel(page)
    await I.goto()
  })

  test("highlights keys and values", async () => {
    await I.focusInput()
    await I.type("is:open")
    await I.seeToken({ text: "is:", type: "key" })
    await I.seeToken({ text: "open", type: "value" })
  })

  test("marks unknown filters invalid", async () => {
    await I.focusInput()
    await I.type("nope:x")
    await I.seeInvalidToken("nope:")
  })
})
