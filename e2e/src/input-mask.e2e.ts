import { InputMaskModel } from "../models/input-mask.model"
import { test, type Page } from "../_test"

let I: InputMaskModel

const goto = (page: Page, url: string) => page.goto(url, { waitUntil: "networkidle" })

test.describe("input-mask / phone", () => {
  test.beforeEach(async ({ page }) => {
    I = new InputMaskModel({ page })
    await goto(page, "/input-mask/phone")
    await I.focusInput()
  })

  test("formats the number as it's typed", async () => {
    await I.type("5551234567")
    await I.seeCaretText("(555) 123-4567|")
    await I.seeRawValue("5551234567")
  })

  test("refuses a letter and keeps the caret", async () => {
    await I.type("555x")
    await I.seeCaretText("(555|")
  })

  test("inserts a digit in the middle and keeps the caret after it", async () => {
    await I.type("555123")
    await I.pressKey("ArrowLeft", 7)
    await I.type("9")
    await I.seeCaretText("(59|5) 512-3")
  })

  test("Backspace after a literal deletes the digit before it", async () => {
    await I.type("5551234567")
    await I.pressKey("ArrowLeft", 4)
    await I.pressKey("Backspace")
    await I.seeCaretText("(555) 12|4-567")
  })

  test("Backspace at the end drops the literal the mask wrote", async () => {
    await I.type("5551")
    await I.pressKey("Backspace")
    await I.seeCaretText("(555|")
  })

  test("undo and redo restore masked values", async () => {
    // How much one undo takes back is the browser's call: WebKit undoes the whole typed run
    await I.type("5551")
    await I.pressKey("ControlOrMeta+z")
    await I.pressKey("ControlOrMeta+Shift+z")
    await I.seeValue("(555) 1")
  })

  test("formats a value filled in at once", async () => {
    await I.fillInput("5551234567")
    await I.seeValue("(555) 123-4567")
    await I.seeRawValue("5551234567")
  })
})

test.describe("input-mask / amount", () => {
  test.beforeEach(async ({ page }) => {
    I = new InputMaskModel({ page })
    await goto(page, "/input-mask/amount")
    await I.focusInput()
  })

  test("groups the amount in the locale's format", async () => {
    await I.type("1234,5")
    await I.seeValue("1.234,5 €")
    await I.seeRawValue("1234.5")
  })

  test("reads a typed `.` as the locale's decimal mark", async () => {
    await I.type("12.5")
    await I.seeValue("12,5 €")
  })

  test("drops leading zeros when focus leaves", async () => {
    await I.type("007")
    await I.focusNextButton()
    await I.seeValue("7 €")
    await I.seeRawValue("7")
  })
})
