import { ComboboxModel, DialogModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: ComboboxModel
let dialog: DialogModel

test.describe("combobox / cmdk", () => {
  test.beforeEach(async ({ page, ui }) => {
    I = new ComboboxModel({ page })
    dialog = new DialogModel({ page })
    await page.goto("/combobox/cmdk")
    await ui.clickButton("Open Command Menu")
    await I.seeInputIsFocused()
  })

  test("Enter runs the highlighted command and closes the dialog", async ({ ui }) => {
    await I.type("notes")
    await I.seeItemIsHighlighted("Notes")

    await I.pressKey("Enter")
    await dialog.dontSeeContent()
    await ui.see("Selected Action: Notes")
  })

  test("Enter opens a page, and Escape goes back before it closes the dialog", async () => {
    await I.type("ai ext")
    await I.seeItemIsHighlighted(/^AI Extension/)
    await I.pressKey("Enter")
    await I.seeInputValue("")
    await I.seeItem("AI Chat")
    await I.dontSeeItem("App Store")

    await I.pressKey("Escape")
    await dialog.seeContent()
    await I.seeInputValue("ai ext")
    await I.seeItemIsHighlighted(/^AI Extension/)

    await I.pressKey("Escape")
    await dialog.dontSeeContent()
  })

  test("Backspace in an empty input goes up a page", async () => {
    await I.type("ai ext")
    await I.seeItemIsHighlighted(/^AI Extension/)
    await I.pressKey("Enter")
    await I.seeItem("AI Chat")

    await I.pressKey("Backspace")
    await I.seeItem("App Store")
    await I.seeInputIsFocused()
  })

  test("the arrow keys stop at the ends of the list", async () => {
    await I.pressKey("ArrowDown")
    await I.seeItemIsHighlighted("App Store")

    await I.pressKey("ArrowUp")
    await I.seeItemIsHighlighted("App Store")

    await I.pressKey("End")
    await I.seeItemIsHighlighted(/^AI Extension/)
    await I.pressKey("ArrowDown")
    await I.seeItemIsHighlighted(/^AI Extension/)
  })

  test("text that matches nothing shows the empty message", async ({ ui }) => {
    await I.type("qqqq")
    await ui.see("No results found")

    await I.pressKey("Enter")
    await dialog.seeContent()
  })
})
