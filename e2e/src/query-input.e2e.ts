import { QueryInputModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../_test"
import { delayFrames } from "../_utils"

const seeSubmitted = (page: Page, value: string) => expect(page.locator("main output")).toHaveText(value)

const seeSubmissions = (page: Page, values: string[]) =>
  expect(page.locator("main output")).toHaveText(`submitted: ${JSON.stringify(values)}`)

let I: QueryInputModel

test.describe("query-input", () => {
  test.beforeEach(async ({ page }) => {
    I = new QueryInputModel({ page })
    await page.goto("/query-input/basic")
  })

  test("has no accessibility violations", async () => {
    await I.checkAccessibility()
  })

  test("focus shows the filters", async () => {
    await I.clickInput()
    await I.seeContent()
    await I.seeItems(["is", "author", "label", "comments", "created", "draft"])
  })

  test("typing narrows the filters", async () => {
    await I.clickInput()
    await I.type("au")
    await I.seeItems(["author"])
  })
})

test.describe("query-input / keyboard", () => {
  test.beforeEach(async ({ page }) => {
    I = new QueryInputModel({ page })
    await page.goto("/query-input/basic")
  })

  test("Enter picks a filter, then its first value", async () => {
    await I.clickInput()
    await I.type("is")
    await I.pressKey("ArrowDown")
    await I.pressKey("Enter")
    await I.seeInputValue("is:")
    await I.seeItemIsHighlighted("open")

    await I.pressKey("Enter")
    await I.seeInputValue("is:open ")
    await I.dontSeeHighlightedItem()
  })

  test("Enter with nothing highlighted submits", async ({ page }) => {
    await I.clickInput()
    await I.type("crash")
    await I.pressKey("Enter")
    await seeSubmitted(page, "crash")
  })

  test("Escape closes the suggestions and keeps the text", async () => {
    await I.clickInput()
    await I.type("is:")
    await I.pressKey("Escape")
    await I.dontSeeContent()
    await I.seeInputValue("is:")
    await I.seeInputIsFocused()
  })

  test("undo reverts a picked suggestion", async () => {
    await I.clickInput()
    await I.type("bug i")
    await I.pressKey("ArrowDown")
    await I.pressKey("Enter")
    await I.seeInputValue("bug is:")
    await I.pressKey("ControlOrMeta+z")
    await I.seeInputValue("bug i")
  })

  test("picking in the middle keeps the text after the caret", async ({ ui }) => {
    await I.clickInput()
    await I.type("is: bug")
    await I.pressKey("ArrowLeft", 4)
    await I.seeItems(["open", "closed", "merged", "draft"])
    await I.pressKey("ArrowDown")
    await I.seeItemIsHighlighted("open")

    await I.pressKey("Enter")
    await I.seeInputValue("is:open bug")
    // Past the space that was already there, ready for the next filter
    await ui.seeCaretAt("is:open ".length)
  })

  test("Tab picks the highlighted suggestion", async () => {
    await I.clickInput()
    await I.type("au")
    await I.pressKey("ArrowDown")
    await I.pressKey("Tab")
    await I.seeInputValue("author:")
    await I.dontSeeInputIsFocused()
  })

  test("Tab with nothing highlighted keeps the text", async () => {
    await I.clickInput()
    await I.type("au")
    await I.pressKey("Tab")
    await I.dontSeeInputIsFocused()
    await I.dontSeeContent()
    await I.seeInputValue("au")
  })

  test("keys pressed while composing don't highlight, pick or submit", async ({ page }) => {
    await I.clickInput()
    await I.setComposition("a")
    await I.seeItems(["author"])

    await I.pressKey("ArrowDown")
    await I.dontSeeHighlightedItem()
    await I.pressKey("Enter")
    await I.seeInputValue("a")
    await seeSubmitted(page, "")
  })

  test("suggestions follow the caret", async () => {
    await I.clickInput()
    await I.type("is:cl bug")
    await I.pressKey("ArrowLeft", 4)
    await I.seeItems(["closed"])
  })
})

test.describe("query-input / pointer", () => {
  test.beforeEach(async ({ page }) => {
    I = new QueryInputModel({ page })
    await page.goto("/query-input/basic")
  })

  test("clicking a suggestion inserts it and keeps focus", async () => {
    await I.clickInput()
    await I.clickItem("author")
    await I.seeInputValue("author:")
    await I.seeInputIsFocused()
  })

  test("the clear trigger empties the input and keeps focus", async () => {
    await I.clickInput()
    await I.type("is:open")
    await I.clickClearTrigger()
    await I.seeInputValue("")
    await I.seeInputIsFocused()
  })
})

test.describe("query-input / tokens", () => {
  test.beforeEach(async ({ page }) => {
    I = new QueryInputModel({ page })
    await page.goto("/query-input/basic")
  })

  test("highlights keys and values", async () => {
    await I.clickInput()
    await I.type("is:open")
    await I.seeToken("is:", { type: "key" })
    await I.seeToken("open", { type: "value" })
  })

  test("marks unknown filters invalid", async () => {
    await I.clickInput()
    await I.type("nope:x")
    await I.seeTokenIsInvalid("nope:")
  })
})

test.describe("query-input / controlled", () => {
  test.beforeEach(async ({ page }) => {
    I = new QueryInputModel({ page })
    await page.goto("/query-input/controlled")
  })

  const seeValue = (page: Page, value: string) => expect(page.locator("main output")).toHaveText(`value: "${value}"`)

  test("typing the same text after an outside reset updates the value", async ({ page, ui }) => {
    await I.clickInput()
    await I.type("a")
    await seeValue(page, "a")

    await ui.clickButton("Reset")
    await I.seeInputValue("")
    await seeValue(page, "")

    await I.clickInput()
    await I.type("a")
    await seeValue(page, "a")
  })

  test("clearing a value set from outside updates the value", async ({ page, ui }) => {
    await ui.clickButton("Set to is:open")
    await I.seeInputValue("is:open")

    await I.clickInput()
    await I.pressKey("ControlOrMeta+a")
    await I.pressKey("Backspace")
    await I.seeInputValue("")
    await seeValue(page, "")
  })

  test("undo reverts a picked suggestion", async ({ page }) => {
    await I.clickInput()
    await I.type("i")
    await I.pressKey("ArrowDown")
    await I.pressKey("Enter")
    await I.seeInputValue("is:")
    await seeValue(page, "is:")

    await I.pressKey("ControlOrMeta+z")
    await I.seeInputValue("i")
    await seeValue(page, "i")
  })
})

test.describe("query-input / controlled refused", () => {
  test.beforeEach(async ({ page }) => {
    I = new QueryInputModel({ page })
    await page.goto("/query-input/controlled-refused")
  })

  test("a refused edit restores the text and its suggestions", async () => {
    await I.clickInput()
    await I.type("is:")
    await I.seeItems(["open", "closed", "merged", "draft"])

    await I.type("1")
    await I.seeInputValue("is:")
    await I.seeItems(["open", "closed", "merged", "draft"])
  })

  test("a refused edit keeps the caret in place", async ({ ui }) => {
    await I.clickInput()
    await I.type("author")
    await I.pressKey("ArrowLeft", 4)
    await ui.seeCaretAt(2)

    await I.type("1")
    await I.seeInputValue("author")
    await ui.afterNextPaint()
    await ui.seeCaretAt(2)
  })

  test("late frames: keys typed right after a refused edit are kept", async ({ page }) => {
    await delayFrames(page, 300)

    await I.clickInput()
    await I.type("ab1c")

    await I.seeInputValue("abc")
  })
})

test.describe("query-input / form", () => {
  test.beforeEach(async ({ page }) => {
    I = new QueryInputModel({ page })
    await page.goto("/query-input/form")
  })

  test("Enter with nothing highlighted submits the form", async ({ page }) => {
    await I.clickInput()
    await I.pressKey("End")
    await I.type("crash")
    await I.pressKey("Enter")
    await seeSubmissions(page, ["bug crash"])
  })

  test("Enter on a suggestion picks it without submitting the form", async ({ page }) => {
    await I.clickInput()
    await I.pressKey("End")
    await I.type("au")
    await I.pressKey("ArrowDown")
    await I.pressKey("Enter")
    await I.seeInputValue("bug author:")
    await seeSubmissions(page, [])
  })

  test("Enter submits the form when the only suggestion is disabled", async ({ page }) => {
    await I.clickInput()
    await I.pressKey("End")
    await I.type("dra")
    await I.seeItems(["draft"])
    await I.pressKey("ArrowDown")
    await I.pressKey("Enter")
    await seeSubmissions(page, ["bug dra"])
  })

  test("reset restores the default text", async ({ ui }) => {
    await I.clickInput()
    await I.pressKey("End")
    await I.type("crash")
    await ui.clickButton("Reset")
    await I.seeInputValue("bug ")
  })

  test("reset before typing keeps the default text", async ({ ui }) => {
    await I.seeInputValue("bug ")
    await ui.clickButton("Reset")
    await ui.seeKeepsValue(I.page.getByRole("combobox"), "bug ")
  })
})
