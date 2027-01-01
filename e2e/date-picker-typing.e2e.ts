import { test } from "./_test"
import { DatePickerModel } from "./models/datepicker.model"

let I: DatePickerModel

test.describe("date-picker / pasting", () => {
  // Behind UTC, where midnight UTC is still the day before
  test.use({ timezoneId: "America/New_York", permissions: ["clipboard-read", "clipboard-write"] })

  test.beforeEach(async ({ page }) => {
    I = new DatePickerModel(page)
    await I.goto()
  })

  test("an ISO date selects that day on blur", async () => {
    await I.pasteInInput("2024-01-15")
    await I.seeInputHasValue("2024-01-15")

    await I.pressKey("Tab")
    await I.seeInputHasValue("01/15/2024")
    await I.seeSelectedValue("01/15/2024")
  })

  test("an ISO date selects that day on Enter", async () => {
    await I.pasteInInput("2024-01-15")
    await I.pressKey("Enter")
    await I.seeSelectedValue("01/15/2024")
  })

  test("an ISO date can still be edited", async () => {
    await I.pasteInInput("2024-01-15")
    await I.pressKey("Backspace")
    await I.type("6")
    await I.pressKey("Tab")
    await I.seeSelectedValue("01/16/2024")
  })

  test("a date with a month name selects that day", async () => {
    await I.pasteInInput("Jan 15, 2024")
    await I.pressKey("Tab")
    await I.seeSelectedValue("01/15/2024")
  })

  test("another separator keeps the locale's order", async () => {
    await I.clickControls()
    await I.controls.select("locale", "de-DE")

    await I.pasteInInput("15/01/2024")
    await I.pressKey("Tab")
    await I.seeSelectedValue("15.01.2024")
  })
})

test.describe("date-picker / invalid text", () => {
  test.beforeEach(async ({ page }) => {
    I = new DatePickerModel(page)
    await I.goto()
  })

  test("leaving the input empties it when nothing is selected", async () => {
    await I.focusInput()
    await I.type("99/99")
    await I.pressKey("Tab")
    await I.seeInputHasValue("")
  })

  test("leaving the input puts the selected date back", async () => {
    await I.focusInput()
    await I.type("01/15/2024")
    await I.pressKey("Enter")
    await I.seeSelectedValue("01/15/2024")

    await I.type("9")
    await I.pressKey("Tab")
    await I.seeInputHasValue("01/15/2024")
    await I.seeSelectedValue("01/15/2024")
  })
})
