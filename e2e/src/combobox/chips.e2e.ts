import { ComboboxModel } from "@zag-js/testing/playwright"
import { expect, test } from "../../_test"
import { delayFrames } from "../../_utils"

let I: ComboboxModel

test.describe("combobox / chips", () => {
  test.beforeEach(async ({ page }) => {
    I = new ComboboxModel({ page })
    await page.goto("/combobox/chips")
  })

  test("should have no accessibility violations", async () => {
    await I.checkAccessibility()
  })

  test("should render a chip per selected item", async () => {
    await I.seeChips(["United States", "Canada"])

    await I.focusInput()
    await I.type("nig")
    await I.pressKey("ArrowDown")
    await I.pressKey("Enter")

    await I.seeChips(["United States", "Canada", "Nigeria"])
    await I.seeInputValue("")
  })

  test("ArrowLeft at the start of the input should move into the chips", async () => {
    await I.focusInput()
    await I.pressKey("ArrowLeft")
    await I.seeChipIsFocused("Canada")

    await I.pressKey("ArrowLeft")
    await I.seeChipIsFocused("United States")

    // stays on the first chip
    await I.pressKey("ArrowLeft")
    await I.seeChipIsFocused("United States")

    await I.pressKey("ArrowRight")
    await I.seeChipIsFocused("Canada")

    await I.pressKey("ArrowRight")
    await I.seeInputIsFocused()
  })

  test("ArrowLeft should move the caret before moving into the chips", async ({ ui }) => {
    await I.focusInput()
    await I.type("ca")

    await I.pressKey("ArrowLeft")
    await I.seeInputIsFocused()
    await ui.seeCaretAt(1)

    await I.pressKey("ArrowLeft")
    await I.seeInputIsFocused()
    await ui.seeCaretAt(0)

    await I.pressKey("ArrowLeft")
    await I.seeChipIsFocused("Canada")
    await I.seeInputValue("ca")
  })

  test("Home and End should move to the first and last chip", async () => {
    await I.focusInput()
    await I.pressKey("ArrowLeft")
    await I.pressKey("Home")
    await I.seeChipIsFocused("United States")

    await I.pressKey("End")
    await I.seeChipIsFocused("Canada")
  })

  test("Backspace on a chip should remove it and focus the previous chip", async () => {
    await I.focusInput()
    await I.pressKey("ArrowLeft")
    await I.pressKey("Backspace")

    await I.seeChips(["United States"])
    await I.seeChipIsFocused("United States")

    // deleting the last chip returns focus to the input
    await I.pressKey("Backspace")
    await I.seeChips([])
    await I.seeInputIsFocused()
  })

  test("Delete on a chip should remove it and focus the next chip", async () => {
    await I.focusInput()
    await I.pressKey("ArrowLeft", 2)
    await I.pressKey("Delete")

    await I.seeChips(["Canada"])
    await I.seeChipIsFocused("Canada")
  })

  test("Backspace in an empty input should focus the last chip, then remove it", async () => {
    await I.focusInput()
    await I.pressKey("Backspace")

    await I.seeChips(["United States", "Canada"])
    await I.seeChipIsFocused("Canada")

    await I.pressKey("Backspace")
    await I.seeChips(["United States"])
    await I.seeChipIsFocused("United States")
  })

  test("deleting a chip should announce it", async ({ ui }) => {
    await I.clickChipRemoveTrigger("Canada")
    await I.seeChips(["United States"])
    await expect(ui.liveRegion("polite")).toContainText("Canada removed")
  })

  test("Backspace in an input with text should edit the text", async () => {
    await I.focusInput()
    await I.type("ca")
    await I.pressKey("Backspace")

    await I.seeInputValue("c")
    await I.seeChips(["United States", "Canada"])
  })

  test("clicking a remove trigger should remove its chip", async () => {
    await I.clickChipRemoveTrigger("United States")

    await I.seeChips(["Canada"])
    await I.seeInputIsFocused()
  })

  test("typing on a chip should type into the input", async () => {
    await I.focusInput()
    await I.pressKey("ArrowLeft")
    await I.pressKey("j")

    await I.seeInputIsFocused()
    await I.seeInputValue("j")
  })

  test("Escape on a chip should return to the input", async () => {
    await I.focusInput()
    await I.pressKey("ArrowLeft")
    await I.pressKey("Escape")

    await I.seeInputIsFocused()
    await I.seeChips(["United States", "Canada"])
  })

  test("pressing the space around the chips should focus the input", async () => {
    await I.clickChipGroup({ position: { x: 2, y: 2 } })
    await I.seeInputIsFocused()
  })

  test("ArrowDown on a chip should open the list", async () => {
    await I.focusInput()
    await I.pressKey("ArrowLeft")
    await I.pressKey("ArrowDown")

    await I.seeInputIsFocused()
    await I.seeContent()
  })

  test("should have no accessibility violations when open", async () => {
    await I.focusInput()
    await I.pressKey("ArrowDown")
    await I.seeContent()

    await I.checkAccessibility()
  })

  test("removing a chip keeps the typed text", async () => {
    await I.focusInput()
    await I.type("nig")
    await I.seeItems(["Nigeria"])

    await I.clickChipRemoveTrigger("Canada")
    await I.seeChips(["United States"])
    await I.seeInputValue("nig")
  })

  test("removing a chip keeps the list open and unselects its item", async () => {
    await I.focusInput()
    await I.pressKey("ArrowDown")
    await I.seeItemIsSelected("Canada")

    await I.clickChipRemoveTrigger("Canada")
    await I.seeContent()
    await I.dontSeeItemIsSelected("Canada")
    await I.seeItemIsSelected("United States")
  })

  test("choosing a chosen item again removes its chip", async () => {
    await I.focusInput()
    await I.type("cana")
    await I.clickItem("Canada")

    await I.seeChips(["United States"])
  })

  test("Enter and ArrowUp on a chip return to the input", async () => {
    await I.focusInput()
    await I.pressKey("ArrowLeft")
    await I.seeChipIsFocused("Canada")

    await I.pressKey("Enter")
    await I.seeInputIsFocused()
    await I.dontSeeContent()

    await I.pressKey("ArrowLeft")
    await I.pressKey("ArrowUp")
    await I.seeInputIsFocused()
    await I.seeContent()
  })

  test("a shortcut on a chip leaves focus on it", async () => {
    await I.focusInput()
    await I.pressKey("ArrowLeft")
    await I.pressKey("ControlOrMeta+c")

    await I.seeChipIsFocused("Canada")
  })

  test("late frames: Backspace held down removes every chip", async ({ page }) => {
    await I.focusInput()
    await delayFrames(page, 300)
    await I.pressKey("Backspace", 3)

    await I.seeChips([])
    await I.seeInputIsFocused()
  })

  test("late frames: a key pressed right after removing a chip moves from its neighbor", async ({ page }) => {
    await I.focusInput()
    await I.type("mal")
    await I.clickItem("Malta")
    await I.seeChips(["United States", "Canada", "Malta"])
    await I.pressKey("Escape")

    await delayFrames(page, 300)
    await I.pressKey("Backspace", 2)
    await I.pressKey("ArrowLeft")
    await I.seeChips(["United States", "Canada"])

    // outlasts the late frame, which must not move focus back
    await page.waitForTimeout(400)
    await I.seeChipIsFocused("United States")
  })
})
