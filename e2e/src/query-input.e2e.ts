import { QueryInputModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../_test"

const seeSubmitted = (page: Page, value: string) => expect(page.locator("main output")).toHaveText(value)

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
})
