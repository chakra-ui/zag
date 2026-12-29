import { ComboboxModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"
import { addOutsideButton, pressOutsideButton, seeOutsideClicks } from "../../_utils"
import { ScrollLockModel } from "../../models/scroll-lock.model"

const list = (page: Page) => page.locator("[data-combobox-list]")

const scrollListToBottom = (page: Page) => list(page).evaluate((el) => (el.scrollTop = el.scrollHeight))

async function seeListIsScrolled(page: Page) {
  await expect.poll(() => list(page).evaluate((el) => el.scrollTop)).toBeGreaterThan(0)
}

async function seeListScrollTop(page: Page, top: number) {
  await expect.poll(() => list(page).evaluate((el) => el.scrollTop)).toBe(top)
}

/** The item at this position among all items is highlighted, for paging by a count */
async function seeHighlightedIndex(page: Page, index: number) {
  await expect(page.locator("[data-combobox-item]").nth(index)).toHaveAttribute("data-highlighted", "")
}

/** The items the example's `onValueChange` reported, or `N/A` */
async function seeOnValueChangeItems(page: Page, text: string) {
  await expect(page.getByTestId("on-value-change-items")).toContainText(text)
}

async function closeByClickingOutside() {
  await I.clickOutside()
  await I.dontSeeContent()
}

let I: ComboboxModel

test.describe("combobox", () => {
  test.beforeEach(async ({ page }) => {
    I = new ComboboxModel({ page })
    await page.goto("/combobox/basic")
  })

  test("should have no accessibility violations", async () => {
    await I.checkAccessibility()
  })

  test("[pointer] should open combobox menu when arrow is clicked", async () => {
    await I.clickTrigger()
    await I.seeContent()
    await I.seeInputIsFocused()
  })

  test("[keyboard] Escape should close content", async () => {
    await I.clickTrigger()
    await I.seeContent()
    await I.seeInputIsFocused()
    await I.pressKey("Escape")
    await I.dontSeeContent()
  })

  test("[keyboard] typing scrolls the list back to the top", async ({ page }) => {
    await I.clickTrigger()
    await I.seeContent()

    await scrollListToBottom(page)
    await seeListIsScrolled(page)

    await I.focusInput()
    await I.type("a")
    await seeListScrollTop(page, 0)
  })

  test("[keyboard] should open combobox menu when typing", async () => {
    await I.focusInput()
    await I.type("c")
    await I.seeContent()
    await I.seeInputIsFocused()
    await I.type("an")
    await I.seeItemIsHighlighted("Canada")
    await I.seeInputIsFocused()

    await I.pressKey("Enter")
    await I.seeInputValue("Canada")
    await I.dontSeeContent()
  })

  test("[pointer / selection]", async () => {
    await I.clickTrigger()

    await I.hoverItem("Zambia")
    await I.seeItemIsHighlighted("Zambia")

    await I.clickItem("Zambia")
    await I.seeInputValue("Zambia")
    await I.dontSeeContent()
  })

  test("[pointer] select and select again", async () => {
    await I.clickTrigger()

    await I.clickItem("Zambia")
    await I.seeInputValue("Zambia")

    await I.clickTrigger()
    await I.clickItem("Canada")

    await I.seeInputValue("Canada")
  })

  test("[keyboard / loop] on arrow down, open and highlight first enabled option", async () => {
    await I.focusInput()
    await I.pressKey("ArrowDown")

    await I.seeContent()
    await I.seeItemIsHighlighted("Zambia")

    await I.pressKey("ArrowUp")
    await I.seeItemIsHighlighted("Tunisia")
  })

  test("[keyboard / no-loop] on arrow down, open and highlight first enabled option", async ({ controls }) => {
    await controls.bool("loopFocus", false)

    await I.focusInput()
    await I.pressKey("ArrowDown")

    await I.seeContent()
    await I.seeItemIsHighlighted("Zambia")

    await I.pressKey("ArrowUp")
    await I.seeItemIsHighlighted("Zambia")
  })

  test("[keyboard / loop] on arrow up, open and highlight last enabled option", async () => {
    await I.focusInput()
    await I.pressKey("ArrowUp")

    await I.seeContent()
    await I.seeItemIsHighlighted("Tunisia")
  })

  test("[keyboard / no-loop] on arrow up, open and highlight last enabled option", async ({ controls }) => {
    await controls.bool("loopFocus", false)

    await I.focusInput()
    await I.pressKey("ArrowUp")

    await I.seeContent()
    await I.seeItemIsHighlighted("Tunisia")
  })

  test("[keyboard / open] on home and end, when open, focus first and last option", async () => {
    await I.clickTrigger()

    await I.pressKey("ArrowDown", 3)
    await I.seeItemIsHighlighted("Canada")

    await I.pressKey("Home")
    await I.seeItemIsHighlighted("Zambia")

    await I.pressKey("End")
    await I.seeItemIsHighlighted("Tunisia")
  })

  test("[keyboard / open] on page down and up, move highlight by a page", async ({ page }) => {
    await I.clickTrigger()
    await I.pressKey("Home")
    await seeHighlightedIndex(page, 0)

    await I.pressKey("PageDown")
    await seeHighlightedIndex(page, 10)

    await I.pressKey("PageUp")
    await seeHighlightedIndex(page, 0)

    await I.pressKey("End")
    await I.pressKey("PageDown")
    await I.seeItemIsHighlighted("Tunisia")
  })

  test("[keyboard / closed] on home and end, caret moves to start and end", async ({ controls, ui }) => {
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

  test("[keyboard / arrowdown / loop]", async () => {
    await I.focusInput()
    await I.type("mal")

    await I.pressKey("ArrowDown", 4)
    await I.seeItemIsHighlighted("Malta")

    await I.pressKey("ArrowDown")
    await I.seeItemIsHighlighted("Malawi")
  })

  test("[keyboard / arrowdown / no-loop]", async ({ controls }) => {
    await controls.bool("loopFocus", false)

    await I.focusInput()
    await I.type("mal")
    await I.pressKey("ArrowDown", 4)
    await I.seeItemIsHighlighted("Malta")

    await I.pressKey("ArrowDown")
    await I.seeItemIsHighlighted("Malta")
  })

  test("[keyboard / arrowup / loop]", async () => {
    await I.focusInput()
    await I.type("mal")
    await I.pressKey("ArrowUp")
    await I.seeItemIsHighlighted("Malta")
  })

  test("[keyboard / arrowup / no-loop]", async ({ controls }) => {
    await controls.bool("loopFocus", false)
    await I.focusInput()
    await I.type("mal")
    await I.pressKey("ArrowUp")
    await I.seeItemIsHighlighted("Malawi")
  })

  test("[pointer / open-on-click]", async ({ controls }) => {
    await controls.bool("openOnClick", true)
    await I.clickInput()
    await I.seeContent()
  })

  test("selects value on click", async () => {
    await I.clickTrigger()
    await I.clickItem("Zambia")
    await I.seeItemIsChecked("Zambia")
  })

  test("can clear value", async () => {
    await I.clickTrigger()
    await I.clickItem("Zambia")
    await I.clickTrigger()
    await I.clickClearTrigger()
    await I.seeInputValue("")
    await I.dontSeeItemIsChecked("Zambia")
  })

  test("should scroll selected option into view", async () => {
    await I.clickTrigger()
    await I.clickItem("Malta")
    await I.clickTrigger()
    await I.seeItemIsHighlighted("Malta")
    await I.seeItemIsInView("Malta")
  })

  test("[selection=clear] should clear input value", async ({ controls }) => {
    await controls.select("selectionBehavior", "clear")
    await I.focusInput()
    await I.type("mal")
    await I.pressKey("Enter")
    await I.seeInputValue("")
  })

  test("[selection=replace] should show the chosen label", async () => {
    await I.focusInput()
    await I.type("mal")
    await I.pressKey("Enter")
    await I.seeInputValue("Malawi")
  })

  test("[selection=preserve] should keep the typed text after choosing", async ({ controls }) => {
    await controls.select("selectionBehavior", "preserve")
    await I.focusInput()
    await I.type("mal")
    await I.pressKey("Enter")
    await I.seeInputValue("mal")

    await I.clickOutside()
    await I.seeInputValue("mal")

    await I.clickTrigger()
    await I.seeItemIsChecked("Malawi")
  })

  test("[selection=preserve][multiple] should keep the text to choose several matches", async ({ controls }) => {
    await controls.bool("multiple")
    await controls.select("selectionBehavior", "preserve")
    await I.focusInput()
    await I.type("mal")
    await I.pressKey("Enter")
    await I.pressKey("ArrowDown")
    await I.pressKey("Enter")

    await I.seeInputValue("mal")
    await I.seeItemIsChecked("Malawi")
    await I.seeItemIsChecked("Malaysia")
  })

  test("[selection=clear][multiple] should clear the text after each choice", async ({ controls }) => {
    await controls.bool("multiple")
    await controls.select("selectionBehavior", "clear")
    await I.focusInput()
    await I.type("mal")
    await I.pressKey("Enter")
    await I.seeInputValue("")
  })

  test("[disabled] should not open or take input", async ({ controls }) => {
    await controls.bool("disabled")
    await I.seeInputIsDisabled()
    await I.clickTrigger({ force: true })
    await I.dontSeeContent()
  })

  test("[readOnly] should not open or change the text", async ({ controls }) => {
    await controls.bool("readOnly")
    await I.seeInputIsReadOnly()
    await I.focusInput()
    await I.type("mal")
    await I.seeInputValue("")
    await I.pressKey("ArrowDown")
    await I.dontSeeContent()
  })

  test("[readOnly] an item can't be chosen when the list was already open", async ({ page }) => {
    await I.focusInput()
    await I.type("ca")
    await I.seeContent()

    // A real click would close the list
    await page.getByRole("checkbox", { name: "readOnly" }).dispatchEvent("click")
    await I.seeInputIsReadOnly()

    await I.clickItem("Canada")
    await I.seeInputValue("ca")
    await I.dontSeeItemIsSelected("Canada")
  })

  test("[keyboard] emptying the text clears the value", async ({ page }) => {
    await I.focusInput()
    await I.type("mal")
    await I.pressKey("Enter")
    await seeOnValueChangeItems(page, "Malawi")

    await I.pressKey("ControlOrMeta+A")
    await I.pressKey("Backspace")
    await seeOnValueChangeItems(page, "N/A")
  })

  test("[keyboard] Escape brings back the value emptying the text cleared", async ({ page }) => {
    await I.focusInput()
    await I.type("mal")
    await I.pressKey("Enter")
    await I.seeInputValue("Malawi")

    await I.pressKey("ControlOrMeta+A")
    await I.pressKey("Backspace")
    await seeOnValueChangeItems(page, "N/A")

    await I.pressKey("Escape")
    await I.dontSeeContent()
    await I.seeInputValue("Malawi")
    await seeOnValueChangeItems(page, "Malawi")
  })

  test("[keyboard] Escape brings back the value after emptying and typing again", async ({ page }) => {
    await I.focusInput()
    await I.type("mal")
    await I.pressKey("Enter")
    await I.seeInputValue("Malawi")

    await I.pressKey("ControlOrMeta+A")
    await I.pressKey("Backspace")
    await I.focusInput()
    await I.type("zam")
    await I.seeItemIsHighlighted("Zambia")

    await I.pressKey("Escape")
    await I.seeInputValue("Malawi")
    await seeOnValueChangeItems(page, "Malawi")
  })

  test("[keyboard] Escape restores the chosen label over typed text in one press", async () => {
    await I.focusInput()
    await I.type("mal")
    await I.pressKey("Enter")
    await I.seeInputValue("Malawi")

    await I.pressKey("ControlOrMeta+A")
    await I.focusInput()
    await I.type("zzz")
    await I.seeContent()

    await I.pressKey("Escape")
    await I.dontSeeContent()
    await I.seeInputValue("Malawi")
  })

  test("[pointer] clicking outside after emptying the text keeps it empty", async ({ page }) => {
    await I.focusInput()
    await I.type("mal")
    await I.pressKey("Enter")
    await I.seeInputValue("Malawi")

    await I.pressKey("ControlOrMeta+A")
    await I.pressKey("Backspace")
    await I.seeContent()

    await closeByClickingOutside()
    await I.seeInputValue("")
    await seeOnValueChangeItems(page, "N/A")
  })

  test("[keyboard] Tab closes the list without choosing", async ({ controls }) => {
    await controls.bool("autoHighlight", false)
    await I.focusInput()
    await I.type("mal")
    await I.pressKey("ArrowDown")
    await I.seeItemIsHighlighted("Malawi")

    await I.pressKey("Tab")
    await I.dontSeeContent()
    await I.seeInputValue("")
  })

  test("[keyboard] Tab leaves in one press when the list scrolls, keeping emptied text empty", async ({ page }) => {
    await I.focusInput()
    await I.type("mal")
    await I.pressKey("Enter")
    await I.seeInputValue("Malawi")

    await I.pressKey("ControlOrMeta+A")
    await I.pressKey("Backspace")
    await seeOnValueChangeItems(page, "N/A")
    await I.seeContent()

    await I.pressKey("Tab")
    await I.dontSeeContent()
    await I.dontSeeInputIsFocused()
    await I.seeInputValue("")
  })

  test("[pointer] clicking outside reverts unmatched text", async () => {
    await I.focusInput()
    await I.type("mal")
    await I.pressKey("Enter")
    await I.seeInputValue("Malawi")

    await I.pressKey("ControlOrMeta+A")
    await I.focusInput()
    await I.type("zzz")
    await I.seeContent()
    await closeByClickingOutside()
    await I.seeInputValue("Malawi")
  })

  test("[pointer] the trigger closes an open list", async () => {
    await I.clickTrigger()
    await I.seeContent()
    await I.clickTrigger()
    await I.dontSeeContent()
  })

  test("[pointer] clicking the label focuses the input without opening", async () => {
    await I.clickLabel()
    await I.seeInputIsFocused()
    await I.dontSeeContent()
  })

  test("reopening after a choice shows every item with the choice highlighted", async () => {
    await I.focusInput()
    await I.type("mal")
    await I.pressKey("Enter")
    await I.seeInputValue("Malawi")

    await I.clickTrigger()
    await I.seeItem("Zambia")
    await I.seeItemIsHighlighted("Malawi")
  })

  test("[a11y] aria-activedescendant follows the highlight after filtering", async () => {
    await I.focusInput()
    await I.type("mal")
    await I.seeItemIsHighlighted("Malawi")
    await I.seeHighlightedItemIsActiveDescendant()

    await I.pressKey("ArrowDown")
    await I.seeItemIsHighlighted("Malaysia")
    await I.seeHighlightedItemIsActiveDescendant()
  })

  test("[callback] onValueChange should include selected item in items", async ({ page }) => {
    await I.clickTrigger()
    await I.clickItem("Zambia")
    await seeOnValueChangeItems(page, "Zambia")
  })

  test("[callback] onValueChange items should be empty after clearing", async ({ page }) => {
    await I.clickTrigger()
    await I.clickItem("Zambia")
    await seeOnValueChangeItems(page, "Zambia")
    await I.clickTrigger()
    await I.clickClearTrigger()
    await seeOnValueChangeItems(page, "N/A")
  })

  test("[callback] onValueChange items should track latest selected item", async ({ page }) => {
    await I.clickTrigger()
    await I.clickItem("Zambia")
    await seeOnValueChangeItems(page, "Zambia")

    await I.clickTrigger()
    await I.clickItem("Canada")
    await seeOnValueChangeItems(page, "Canada")
    await expect(page.getByTestId("on-value-change-items")).not.toContainText("Zambia")
  })

  test("[no value] enter behavior for custom values", async ({ controls }) => {
    await controls.bool("autoHighlight", false)
    await I.focusInput()
    await I.type("foo")
    await I.pressKey("Enter")
    await I.seeInputValue("")
  })

  test("[value] enter reverts the value", async ({ controls }) => {
    await controls.bool("autoHighlight", false)
    await I.focusInput()
    await I.type("mal")
    await I.clickItem("Malawi")

    await I.pressKey("ControlOrMeta+A")
    await I.focusInput()
    await I.type("foo")
    await I.pressKey("Enter")

    await I.seeInputValue("Malawi")
  })
})

test.describe("combobox / scroll under resting cursor", () => {
  test.beforeEach(async ({ page }) => {
    I = new ComboboxModel({ page })
    await page.goto("/combobox/basic")
  })

  test("on end key, keep highlight when scroll moves content under the cursor", async () => {
    await I.clickTrigger()
    await I.hoverItem("Canada")
    await I.seeItemIsHighlighted("Canada")
    await I.pressKey("End")
    await I.seeItemIsHighlighted("Tunisia")
    await I.seeItemIsInView("Tunisia")
  })

  test("after keyboard scroll, hover still moves the highlight", async () => {
    await I.clickTrigger()
    await I.hoverItem("Canada")
    await I.pressKey("End")
    await I.seeItemIsHighlighted("Tunisia")
    await I.hoverItem("Tonga")
    await I.seeItemIsHighlighted("Tonga")
  })
})

test.describe("combobox [highlight frame]", () => {
  test.beforeEach(async ({ page }) => {
    I = new ComboboxModel({ page })
    await page.clock.install()
    await page.goto("/combobox/basic")
    const now = await page.evaluate(() => Date.now())
    await page.clock.pauseAt(now + 60_000)
  })

  test("Escape right after ArrowDown should not leave a highlighted item", async ({ page }) => {
    await I.focusInput()
    await I.seeInputIsFocused()

    await I.pressKey("ArrowDown")
    await I.pressKey("Escape")
    await page.clock.runFor(32)

    await I.dontSeeContent()
    await I.dontSeeHighlightedItem()
  })

  test("arrow keys right after opening move from the first highlight", async () => {
    await I.focusInput()
    await I.pressKey("ArrowDown")
    await I.pressKey("ArrowDown")
    await I.pressKey("ArrowDown")
    await I.seeItemIsHighlighted("Canada")

    await I.pressKey("Enter")
    await I.seeInputValue("Canada")
  })

  test("Enter right after opening selects the first highlight", async () => {
    await I.focusInput()
    await I.pressKey("ArrowDown")
    await I.pressKey("Enter")
    await I.seeInputValue("Zambia")
  })
})

test.describe("combobox / inline list without content", () => {
  test.beforeEach(async ({ page }) => {
    I = new ComboboxModel({ page })
    await page.goto("/combobox/inline-list")
  })

  test("doesn't move focus into the input on mount", async ({ page }) => {
    await expect(page.getByRole("combobox")).not.toBeFocused()
  })

  test("[keyboard] Enter right after typing selects the first match", async ({ page }) => {
    await page.getByRole("combobox").focus()

    // hold animation frames so the keys land before the next one, like a fast typist
    await page.evaluate(() => {
      window.requestAnimationFrame = () => 0
    })
    await page.keyboard.insertText("Japan")
    await I.pressKey("Enter")

    await expect(page.getByText("Selected: Japan")).toBeVisible()
  })
})

test.describe("combobox / modal", () => {
  test.beforeEach(async ({ page }) => {
    I = new ComboboxModel({ page })
    await page.goto("/combobox/basic")
    await addOutsideButton(page)
  })

  test("non-modal: a press outside closes the list and reaches the page", async ({ page }) => {
    const lock = new ScrollLockModel({ page })

    await I.clickTrigger()
    await I.seeContent()
    await lock.dontSeeIsLocked()

    await pressOutsideButton(page)
    await I.dontSeeContent()
    await seeOutsideClicks(page, 1)
  })

  test("modal: locks scroll while open", async ({ page, controls }) => {
    const lock = new ScrollLockModel({ page })
    await controls.bool("modal", true)

    await I.clickTrigger()
    await I.seeContent()
    await lock.seeIsLocked()

    await I.pressKey("Escape")
    await I.dontSeeContent()
    await lock.dontSeeIsLocked()
  })

  test("modal: a press outside only closes the list", async ({ page, controls }) => {
    await controls.bool("modal", true)

    await I.clickTrigger()
    await I.seeContent()

    await pressOutsideButton(page)
    await I.dontSeeContent()
    await seeOutsideClicks(page, 0)
  })

  test("modal: the input stays usable", async ({ controls }) => {
    await controls.bool("modal", true)

    await I.clickTrigger()
    await I.seeContent()

    await I.clickInput()
    await I.seeContent()
    await I.type("mal")
    await I.seeItem("Malawi")
    await I.seeInputIsFocused()
  })

  test("modal: the trigger still closes the list", async ({ controls }) => {
    await controls.bool("modal", true)

    await I.clickTrigger()
    await I.seeContent()

    await I.clickTrigger()
    await I.dontSeeContent()
  })

  test("modal: the clear trigger stays usable", async ({ controls }) => {
    await controls.bool("modal", true)

    await I.focusInput()
    await I.type("mal")
    await I.pressKey("Enter")
    await I.seeInputValue("Malawi")

    await I.clickTrigger()
    await I.seeContent()

    await I.clickClearTrigger()
    await I.seeInputValue("")
  })

  test("modal: the page is usable again after the list closes", async ({ page, controls }) => {
    await controls.bool("modal", true)

    await I.clickTrigger()
    await I.pressKey("Escape")
    await I.dontSeeContent()

    await pressOutsideButton(page)
    await seeOutsideClicks(page, 1)
  })
})

test.describe("combobox / touch", () => {
  test.use({ hasTouch: true })

  test.beforeEach(async ({ page }) => {
    I = new ComboboxModel({ page })
    await page.goto("/combobox/basic")
  })

  async function tapToSelect(label: string) {
    await I.clickTrigger({ interactionType: "touch" })
    await I.seeContent()
    await I.clickItem(label, { interactionType: "touch" })
    await I.dontSeeContent()
  }

  test("tapping the trigger opens the list without focusing the input", async () => {
    await I.clickTrigger({ interactionType: "touch" })
    await I.seeContent()
    await I.dontSeeInputIsFocused()
  })

  test("tapping an item closes the list without focusing the input", async () => {
    await tapToSelect("Zambia")
    await I.seeInputValue("Zambia")
    await I.dontSeeInputIsFocused()
  })

  test("tapping the clear trigger clears without focusing the input", async () => {
    await tapToSelect("Zambia")
    await I.clickClearTrigger({ interactionType: "touch" })
    await I.seeInputValue("")
    await I.dontSeeInputIsFocused()
  })

  test("tapping the clear trigger while typing keeps the input focused", async () => {
    await I.clickInput({ interactionType: "touch" })
    await I.type("Zam")
    await I.clickItem("Zambia", { interactionType: "touch" })
    await I.seeInputIsFocused()
    await I.clickClearTrigger({ interactionType: "touch" })
    await I.seeInputValue("")
    await I.seeInputIsFocused()
  })

  test("clicking the clear trigger with a mouse focuses the input", async () => {
    await tapToSelect("Zambia")
    await I.clickClearTrigger({ interactionType: "mouse" })
    await I.seeInputValue("")
    await I.seeInputIsFocused()
  })
})

test.describe("combobox / composition", () => {
  test.beforeEach(async ({ page }) => {
    I = new ComboboxModel({ page })
    await page.goto("/combobox/basic")
  })

  test("the first composed character stays when it opens the list", async ({ page, ui }) => {
    await I.focusInput()
    await I.setComposition("z")

    await I.seeContent()
    await ui.seeKeepsValue(page.locator("[data-combobox-input]"), "z")
  })

  test("composed text stays when the highlight moves", async ({ page, ui }) => {
    await I.focusInput()
    await I.setComposition("z")
    await I.setComposition("za")

    await I.hoverItem("Zambia")
    await I.seeItemIsHighlighted("Zambia")

    await ui.seeKeepsValue(page.locator("[data-combobox-input]"), "za")
  })

  test("the list filters once the composition ends", async () => {
    await I.focusInput()
    await I.setComposition("zam")
    await I.seeItem("Canada")

    await I.commitComposition("zam")

    await I.seeInputValue("zam")
    await I.dontSeeItem("Canada")
    await I.seeItem("Zambia")
  })

  test("a composition that ends empty leaves the input empty", async () => {
    await I.focusInput()
    await I.setComposition("z")
    await I.setComposition("")

    await I.seeInputValue("")
  })

  test("picking an item replaces the composed text", async () => {
    await I.focusInput()
    await I.setComposition("za")
    await I.clickItem("Zambia")

    await I.dontSeeContent()
    await I.seeInputValue("Zambia")
  })
})
