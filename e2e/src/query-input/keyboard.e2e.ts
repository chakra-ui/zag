import { QueryInputModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"

const seeSubmitted = (page: Page, value: string) => expect(page.locator("main output")).toHaveText(value)

let I: QueryInputModel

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
