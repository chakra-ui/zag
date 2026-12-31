import { ComboboxModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"
import { makeOnlyTabStop, part } from "../../_utils"

let I: ComboboxModel

test.describe("combobox / keyboard", () => {
  test.beforeEach(async ({ page }) => {
    I = new ComboboxModel({ page })
    await page.goto("/combobox/basic")
  })

  test("ArrowDown opens the list at the first item, and ArrowUp wraps to the last", async () => {
    await I.focusInput()
    await I.pressKey("ArrowDown")

    await I.seeContent()
    await I.seeItemIsHighlighted("Zambia")

    await I.pressKey("ArrowUp")
    await I.seeItemIsHighlighted("Tunisia")
  })

  test("[loopFocus=false] ArrowUp stays on the first item", async ({ controls }) => {
    await controls.bool("loopFocus", false)

    await I.focusInput()
    await I.pressKey("ArrowDown")

    await I.seeContent()
    await I.seeItemIsHighlighted("Zambia")

    await I.pressKey("ArrowUp")
    await I.seeItemIsHighlighted("Zambia")
  })

  test("ArrowUp opens the list at the last item", async () => {
    await I.focusInput()
    await I.pressKey("ArrowUp")

    await I.seeContent()
    await I.seeItemIsHighlighted("Tunisia")
  })

  test("[loopFocus=false] ArrowUp opens the list at the last item", async ({ controls }) => {
    await controls.bool("loopFocus", false)

    await I.focusInput()
    await I.pressKey("ArrowUp")

    await I.seeContent()
    await I.seeItemIsHighlighted("Tunisia")
  })

  test("ArrowDown wraps from the last match to the first", async () => {
    await I.focusInput()
    await I.type("mal")

    await I.pressKey("ArrowDown", 4)
    await I.seeItemIsHighlighted("Malta")

    await I.pressKey("ArrowDown")
    await I.seeItemIsHighlighted("Malawi")
  })

  test("[loopFocus=false] ArrowDown stays on the last match", async ({ controls }) => {
    await controls.bool("loopFocus", false)

    await I.focusInput()
    await I.type("mal")
    await I.pressKey("ArrowDown", 4)
    await I.seeItemIsHighlighted("Malta")

    await I.pressKey("ArrowDown")
    await I.seeItemIsHighlighted("Malta")
  })

  test("ArrowUp wraps from the first match to the last", async () => {
    await I.focusInput()
    await I.type("mal")
    await I.pressKey("ArrowUp")
    await I.seeItemIsHighlighted("Malta")
  })

  test("[loopFocus=false] ArrowUp stays on the first match", async ({ controls }) => {
    await controls.bool("loopFocus", false)
    await I.focusInput()
    await I.type("mal")
    await I.pressKey("ArrowUp")
    await I.seeItemIsHighlighted("Malawi")
  })

  test("Home and End highlight the first and last item while open", async () => {
    await I.clickTrigger()

    await I.pressKey("ArrowDown", 3)
    await I.seeItemIsHighlighted("Canada")

    await I.pressKey("Home")
    await I.seeItemIsHighlighted("Zambia")

    await I.pressKey("End")
    await I.seeItemIsHighlighted("Tunisia")
  })

  test("Home and End move the caret while closed", async ({ controls, ui }) => {
    await controls.bool("allowCustomValue")
    await I.clickTrigger()
    await I.focusInput()
    await I.type("an")
    await I.seeInputValue("an")

    await I.pressKey("Escape")

    await I.pressKey("Home")
    await ui.seeCaretAt(0)

    await I.pressKey("End")
    await ui.seeCaretAt(2)
  })

  test("Tab closes the list without choosing", async ({ controls }) => {
    await controls.bool("autoHighlight", false)
    await I.focusInput()
    await I.type("mal")
    await I.pressKey("ArrowDown")
    await I.seeItemIsHighlighted("Malawi")

    await I.pressKey("Tab")
    await I.dontSeeContent()
    await I.seeInputValue("")
  })

  test("Tab leaves in one press when the list scrolls, keeping emptied text empty", async ({ ui }) => {
    await I.focusInput()
    await I.type("mal")
    await I.pressKey("Enter")
    await I.seeInputValue("Malawi")

    await I.pressKey("ControlOrMeta+A")
    await I.pressKey("Backspace")
    await ui.see("selectedItems: N/A")
    await I.seeContent()

    await I.pressKey("Tab")
    await I.dontSeeContent()
    await I.dontSeeInputIsFocused()
    await I.seeInputValue("")
  })

  test("PageDown and PageUp move the highlight by a page", async () => {
    await I.clickTrigger()
    await I.pressKey("Home")
    await I.seeItemIsHighlighted("Zambia")

    await I.pressKey("PageDown")
    await I.seeItemIsHighlighted("Angola")

    await I.pressKey("PageUp")
    await I.seeItemIsHighlighted("Zambia")

    await I.pressKey("End")
    await I.pressKey("PageDown")
    await I.seeItemIsHighlighted("Tunisia")
  })

  test("Alt+ArrowDown opens the list without a highlight, and Alt+ArrowUp closes it", async () => {
    await I.focusInput()
    await I.pressKey("Alt+ArrowDown")
    await I.seeContent()
    await I.dontSeeHighlightedItem()

    await I.pressKey("Alt+ArrowUp")
    await I.dontSeeContent()
    await I.seeInputIsFocused()
  })

  test("ArrowLeft and ArrowRight move the caret and keep the highlight", async ({ ui }) => {
    await I.focusInput()
    await I.type("mal")
    await I.pressKey("ArrowDown")
    await I.seeItemIsHighlighted("Malaysia")

    await I.pressKey("ArrowLeft", 2)
    await ui.seeCaretAt(1)

    await I.pressKey("ArrowRight")
    await ui.seeCaretAt(2)
    await I.seeItemIsHighlighted("Malaysia")
  })

  test("Shift+Home selects the text and keeps the highlight", async ({ ui }) => {
    await I.focusInput()
    await I.type("mal")
    await I.pressKey("ArrowDown")
    await I.seeItemIsHighlighted("Malaysia")

    await I.pressKey("Shift+Home")
    await ui.seeSelectedText("mal")
    await I.seeItemIsHighlighted("Malaysia")
  })

  test("arrow keys do nothing when nothing matches", async () => {
    await I.focusInput()
    await I.type("zzz")
    await I.dontSeeItem("Zambia")

    await I.pressKey("ArrowDown")
    await I.pressKey("ArrowUp")
    await I.seeInputValue("zzz")

    await I.pressKey("Backspace", 3)
    await I.seeItemIsHighlighted("Zambia")
  })

  test("Shift+Tab closes the list and leaves without choosing", async () => {
    await I.clickTrigger()
    await I.pressKey("ArrowDown")
    await I.seeItemIsHighlighted("Zambia")

    await I.pressKey("Shift+Tab")
    await I.dontSeeContent()
    await I.dontSeeInputIsFocused()
    await I.seeInputValue("")
  })

  test("Escape closes the list and keeps focus in the input", async () => {
    await I.focusInput()
    await I.pressKey("ArrowDown")
    await I.seeItemIsHighlighted("Zambia")

    await I.pressKey("Escape")
    await I.dontSeeContent()
    await I.seeInputIsFocused()

    await I.pressKey("ArrowDown")
    await I.seeItemIsHighlighted("Zambia")
  })

  test("[allowCustomValue] Tab closes the list and keeps the typed text", async ({ controls }) => {
    await controls.bool("allowCustomValue")
    await I.focusInput()
    await I.type("Atlantis")
    await I.seeContent()

    await I.pressKey("Tab")
    await I.dontSeeContent()
    await I.seeInputValue("Atlantis")
  })

  test("Tab closes the list and drops the typed text when nothing else on the page takes focus", async ({ page }) => {
    await I.focusInput()
    await I.type("zam")
    await I.seeContent()
    await makeOnlyTabStop(page.locator(part("combobox", "input")))

    await I.pressKey("Tab")
    await I.dontSeeContent()
    await I.dontSeeInputIsFocused()
    await I.seeInputValue("")
  })

  test("Shift+Tab closes the list when nothing else on the page takes focus", async ({ page }) => {
    await I.focusInput()
    await I.type("ca")
    await I.seeContent()
    await makeOnlyTabStop(page.locator(part("combobox", "input")))

    await I.pressKey("Shift+Tab")
    await I.dontSeeContent()
    await I.dontSeeInputIsFocused()
  })
})
