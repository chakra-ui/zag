import { SelectModel } from "@zag-js/testing/playwright"
import { ScrollLockModel } from "../../models/scroll-lock.model"
import { expect, test, type Page } from "../../_test"
import {
  addOutsideButton,
  dropFocusedElement,
  getFocusPosition,
  pressOutsideButton,
  seeOutsideClicks,
} from "../../_utils"

let I: SelectModel

const trigger = (page: Page) => page.getByRole("combobox").first()

const item = (page: Page, text: string) => page.getByRole("option", { name: text }).first()

/** Text anywhere in the trigger; the example renders the value or placeholder without a value-text part */
async function seeTriggerText(page: Page, text: string) {
  await expect(trigger(page)).toContainText(text)
}

/** Collects the `reason` of each callback the example logs, by its label */
function trackReasons(page: Page) {
  const reasons: Record<string, unknown[]> = {}
  page.on("console", async (message) => {
    const [label, details] = await Promise.all(message.args().map((arg) => arg.jsonValue().catch(() => null)))
    if (typeof label !== "string" || !details) return
    ;(reasons[label] ??= []).push((details as { reason?: unknown }).reason)
  })
  return reasons
}

async function seeLastReason(reasons: Record<string, unknown[]>, label: string, reason: string) {
  await expect.poll(() => reasons[label]?.at(-1)).toBe(reason)
}

function resetForm(page: Page) {
  return page.evaluate(() => document.querySelector("form")?.reset())
}

async function watchNativePicker(page: Page) {
  await page.locator("select[aria-hidden=true]").evaluate((select) => {
    // `:open` (Chromium) updates after the click is dispatched, so read it on the next frame
    document.addEventListener(
      "click",
      () => requestAnimationFrame(() => ((window as any).__nativePickerOpen = select.matches(":open"))),
      { once: true },
    )
  })
}

async function seeNativePickerIsClosed(page: Page) {
  await expect.poll(() => page.evaluate(() => (window as any).__nativePickerOpen)).toBe(false)
}

/** What browser autofill does: sets the hidden select's value, then fires input and change */
async function autofill(page: Page, value: string) {
  await page.locator("select[aria-hidden=true]").evaluate((select: HTMLSelectElement, value) => {
    select.value = value
    select.dispatchEvent(new Event("input", { bubbles: true }))
    select.dispatchEvent(new Event("change", { bubbles: true }))
  }, value)
}

async function renderContentAfterTrigger(page: Page) {
  await page.evaluate(() => {
    const trigger = document.querySelector("[data-select-trigger]")
    const positioner = document.querySelector("[data-select-positioner]")
    if (!trigger || !positioner) throw new Error("Trigger or positioner not found")
    trigger.insertAdjacentElement("afterend", positioner)
  })
}

async function seeFocusAfterTrigger(page: Page) {
  await expect.poll(() => getFocusPosition(trigger(page), { skip: "[data-select-positioner]" })).toBe("after")
}

async function seeFocusBeforeTrigger(page: Page) {
  await expect.poll(() => getFocusPosition(trigger(page), { skip: "[data-select-positioner]" })).toBe("before")
}

// Raw mouse input, for holds and small moves a press-and-release gesture is made of

/** Holds the mouse down near the trigger's start, where the aligned item opens under it */
async function pressTrigger(page: Page) {
  const box = await trigger(page).boundingBox()
  if (!box) throw new Error("Trigger not found")
  await page.mouse.move(box.x + 16, box.y + box.height / 2)
  await page.mouse.down()
}

async function moveMouseToItem(page: Page, text: string) {
  const box = await item(page, text).boundingBox()
  if (!box) throw new Error(`Item ${text} not found`)
  await page.mouse.move(box.x + 16, box.y + box.height / 2, { steps: 8 })
}

async function nudgeMouse(page: Page, offset: { x: number; y: number }) {
  const box = await trigger(page).boundingBox()
  if (!box) throw new Error("Trigger not found")
  await page.mouse.move(box.x + 16 + offset.x, box.y + box.height / 2 + offset.y, { steps: 4 })
}

test.beforeEach(async ({ page }) => {
  I = new SelectModel({ page })
  await page.goto("/select/basic")
})

test.describe("model", () => {
  test("selects with a pointer", async () => {
    await I.clickTrigger()
    await I.seeContent()
    await I.clickItem("Afghanistan (AF)")
    await I.seeValue(["AF"])
    await I.dontSeeContent()
  })

  test("selects with the keyboard", async () => {
    await I.selectOption("Antigua and Barbuda (AG)", { interactionType: "keyboard" })
    await I.seeValue(["AG"])
    await I.dontSeeContent()
    await I.seeTriggerIsFocused()
  })

  test("escape keeps the value", async () => {
    await I.selectOption("Albania (AL)")
    await I.clickTrigger()
    await I.seeItemIsSelected("Albania (AL)")
    await I.pressKey("Escape")
    await I.dontSeeContent()
    await I.seeValue(["AL"])
  })

  test("typeahead highlights the matching item", async () => {
    await I.clickTrigger({ interactionType: "keyboard" })
    await I.type("Arg")
    await I.seeItemIsHighlighted("Argentina (AR)")
  })
})

test.describe("accessibility", () => {
  test("should have no accessibility violation", async () => {
    await I.checkAccessibility()
  })

  test("clicking the label should focus the trigger without opening the native picker", async ({ page }) => {
    await watchNativePicker(page)
    await I.clickLabel()
    await seeNativePickerIsClosed(page)
    await I.seeTriggerIsFocused()
  })
})

test.describe("pointer", () => {
  test("should toggle select", async () => {
    await I.clickTrigger()
    await I.seeContent()

    await I.clickTrigger()
    await I.dontSeeContent()
  })

  test("should deselect", async ({ page, controls }) => {
    await controls.bool("deselectable", true)

    await I.clickTrigger()
    await I.clickItem("Albania")

    await I.clickTrigger()
    await I.clickItem("Albania")

    await seeTriggerText(page, "Select option")
  })

  test("clicking clear trigger should return focus", async ({ page }) => {
    await I.clickTrigger()

    await I.clickItem("Albania")
    await seeTriggerText(page, "Albania")

    await I.clickClearTrigger()

    await I.seeTriggerIsFocused()
    await seeTriggerText(page, "Select option")
  })

  test("should highlight on hover", async () => {
    await I.clickTrigger()
    await I.hoverItem("Albania")
    await I.seeItemIsHighlighted("Albania")

    await I.hoverItem("Algeria")
    await I.seeItemIsHighlighted("Algeria")
  })
})

test.describe("open with keyboard", () => {
  test("should navigate on arrow down", async () => {
    await I.clickTrigger()
    await I.pressKey("ArrowDown", 3)
    await I.seeItemIsHighlighted("Afghanistan")
    await I.seeItemIsInView("Afghanistan")
  })

  test("should navigate on arrow up", async () => {
    await I.clickTrigger()
    await I.pressKey("ArrowUp", 3)
    await I.seeItemIsHighlighted("South Africa")
    await I.seeItemIsInView("South Africa")
  })

  test("should navigate on home/end", async () => {
    await I.clickTrigger()
    await I.pressKey("End")

    await I.seeItemIsHighlighted("Zimbabwe")
    await I.seeItemIsInView("Zimbabwe")

    await I.pressKey("Home")
    await I.seeItemIsHighlighted("Andorra")
    await I.seeItemIsInView("Andorra")
  })

  test("should navigate on page down/up", async () => {
    await I.clickTrigger()
    await I.pressKey("Home")
    await I.seeItemIsHighlighted("Andorra (AD)")

    await I.pressKey("PageDown")
    await I.seeItemIsHighlighted("American Samoa (AS)")

    await I.pressKey("PageDown")
    await I.seeItemIsHighlighted("Burkina Faso (BF)")

    await I.pressKey("PageUp")
    await I.seeItemIsHighlighted("American Samoa (AS)")

    await I.pressKey("PageUp", 2)
    await I.seeItemIsHighlighted("Andorra (AD)")

    await I.pressKey("End")
    await I.pressKey("PageDown")
    await I.seeItemIsHighlighted("Zimbabwe")
    await I.seeItemIsInView("Zimbabwe")
  })

  test("should navigate on typeahead", async () => {
    await I.clickTrigger()
    await I.type("Cy")
    await I.seeItemIsHighlighted("Cyprus")
    await I.seeItemIsInView("Cyprus")
  })

  test("should loop through the options when loop is enabled", async ({ controls }) => {
    await controls.bool("loopFocus")

    await I.focusTrigger()
    await I.pressKey("Enter")
    await I.seeListIsFocused()

    await I.pressKey("ArrowUp")
    await I.seeItemIsHighlighted("Zimbabwe")

    await I.pressKey("ArrowDown")
    await I.seeItemIsHighlighted("Andorra")
  })
})

test.describe("keyboard / close", () => {
  test("should close on escape", async () => {
    await I.clickTrigger()
    await I.pressKey("Escape")
    await I.dontSeeContent()
  })
})

test.describe("keyboard / select", () => {
  test("should select on enter", async ({ page }) => {
    await I.clickTrigger()
    await I.pressKey("ArrowDown")
    await I.pressKey("Enter")
    await I.seeItemIsSelected("Andorra")
    await seeTriggerText(page, "Andorra")
    await I.seeTriggerIsFocused()
  })

  test("should select on space", async ({ page }) => {
    await I.clickTrigger()
    await I.pressKey("ArrowDown")
    await I.pressKey(" ")
    await I.seeItemIsSelected("Andorra")
    await seeTriggerText(page, "Andorra")
    await I.seeTriggerIsFocused()
  })

  test("should close on select", async () => {
    await I.clickTrigger()
    await I.pressKey("ArrowDown")
    await I.pressKey("Enter")
    await I.dontSeeContent()
    await I.seeTriggerIsFocused()
  })

  test("should not close on closeOnSelect = false", async ({ controls }) => {
    await controls.bool("closeOnSelect", false)
    await I.clickTrigger()
    await I.pressKey("ArrowDown")
    await I.pressKey("Enter")
    await I.seeContent()
  })
})

test.describe("open / blur", () => {
  test("should close on outside click", async () => {
    await I.clickTrigger()
    await I.seeContent()

    await I.clickOutside()
    await I.dontSeeContent()
  })

  test("should close on blur - no selection", async ({ page }) => {
    await I.clickTrigger()
    await I.pressKey("ArrowDown", 3)
    await I.clickOutside()
    await I.dontSeeContent()
    await seeTriggerText(page, "Select option")
  })
})

test.describe("focused / open", () => {
  test("should open the select with enter key", async () => {
    await I.focusTrigger()
    await I.pressKey("Enter")
    await I.seeContent()
  })

  test("should open the select with space key", async () => {
    await I.focusTrigger()
    await I.pressKey(" ")
    await I.seeContent()
  })

  test("should open with down arrow keys + highlight first option", async () => {
    await I.focusTrigger()
    await I.pressKey("ArrowDown")
    await I.seeContent()
    await I.seeItemIsHighlighted("Andorra")
  })

  test("should open with up arrow keys  + highlight last option", async () => {
    await I.focusTrigger()
    await I.pressKey("ArrowUp")
    await I.seeContent()
    await I.seeItemIsHighlighted("Zimbabwe")
  })
})

test.describe("closed state + keyboard selection", () => {
  test("should select last option on arrow left", async () => {
    await I.focusTrigger()
    await I.pressKey("ArrowLeft")
    await I.seeItemIsSelected("Zimbabwe")
  })

  test("should select first option on arrow right", async () => {
    await I.focusTrigger()
    await I.pressKey("ArrowRight")
    await I.seeItemIsSelected("Andorra")
  })

  test("should select next options on arrow right", async () => {
    await I.focusTrigger()

    await I.pressKey("ArrowRight")
    await I.seeItemIsSelected("Andorra")

    await I.pressKey("ArrowRight")
    await I.seeItemIsSelected("United Arab Emirates")

    await I.pressKey("ArrowRight")
    await I.seeItemIsSelected("Afghanistan")
  })

  test("should select with typeahead", async () => {
    await I.focusTrigger()
    await I.type("Nigeri")
    await I.seeItemIsSelected("Nigeria")
  })

  test("typeahead: Space opens the select once the search on the trigger has ended", async ({ ui }) => {
    await I.focusTrigger()
    await I.type("Nigeri")
    await I.seeItemIsSelected("Nigeria")

    await ui.wait(500)
    await I.pressKey("Space")
    await I.seeContent()
  })

  test("typeahead: Space selects the item found by typing once the search has ended", async ({ ui }) => {
    await I.clickTrigger()
    await I.seeListIsFocused()
    await I.type("u")
    await I.seeItemIsHighlighted("United Arab Emirates")

    await ui.wait(500)
    await I.pressKey("Space")
    await I.seeItemIsSelected("United Arab Emirates")
    await I.dontSeeContent()
  })

  test("typeahead: Space typed during a search doesn't select the item", async ({ ui }) => {
    await I.clickTrigger()
    await I.seeListIsFocused()
    await I.type("q")
    await I.seeItemIsHighlighted("Qatar")

    // Come back to the item with the arrow keys, so typing its name doesn't move the highlight
    await ui.wait(500)
    await I.pressKey("ArrowUp")
    await I.pressKey("ArrowDown")
    await I.seeItemIsHighlighted("Qatar")

    await I.type("qa ")
    await ui.wait(200)
    await I.seeContent()
    await I.dontSeeItemIsSelected("Qatar")
  })

  test("should cycle selected value with typeahead", async ({ page }) => {
    await I.focusTrigger()

    await I.type("P")
    await I.seeItemIsSelected("Panama")

    await I.type("P")
    await I.seeItemIsSelected("Peru")

    await I.type("P")
    await I.seeItemIsSelected("Papua New Guinea")

    await page.waitForTimeout(350)
    await I.type("K")
    await I.seeItemIsSelected("Kenya")
  })
})

test.describe("hidden select / autofill", () => {
  test("should sync value when hidden select changes externally (e.g. autofill)", async ({ page }) => {
    await seeTriggerText(page, "Select option")

    // Simulate browser autofill: native select value changes + change event fires
    await autofill(page, "AL")

    // Component should sync and display the new value
    await seeTriggerText(page, "Albania (AL)")
  })
})

test.describe("multiple", () => {
  test("should select multiple items", async ({ page, controls }) => {
    await controls.bool("multiple", true)
    await controls.bool("closeOnSelect", false)

    await I.clickTrigger()
    await I.clickItem("Andorra")
    await I.clickItem("Algeria")

    await seeTriggerText(page, "Andorra (AD), Algeria (DZ)")
  })
})

test.describe("compositions", () => {
  test("controlled-ignore should keep selectedItems aligned with controlled value", async ({ page }) => {
    await page.goto("/select/controlled-ignore")
    await I.clickTrigger()
    await I.clickItem("Vue")

    const selectedItems = page.getByTestId("selected-items")
    await expect(selectedItems).toContainText("React")
    await expect(selectedItems).not.toContainText("Vue")
  })

  test("external value change should keep item selection in sync", async ({ page }) => {
    await page.goto("/select/external-value-change")
    await page.getByTestId("filter-vue-button").click()
    await page.getByTestId("set-solid-button").click()

    await seeTriggerText(page, "Solid")
    await I.clickTrigger()
    await expect(page.locator("[data-select-item]", { hasText: "Solid" })).toHaveAttribute("data-state", "checked")
  })
})

test.describe("select / scroll under resting cursor", () => {
  test("on end key, keep highlight when scroll moves content under the cursor", async () => {
    await I.clickTrigger()
    await I.hoverItem("Afghanistan (AF)")
    await I.seeItemIsHighlighted("Afghanistan (AF)")
    await I.pressKey("End")
    await I.seeItemIsHighlighted("Zimbabwe (ZW)")
    await I.seeItemIsInView("Zimbabwe (ZW)")
  })

  test("after keyboard scroll, hover still moves the highlight", async () => {
    await I.clickTrigger()
    await I.hoverItem("Afghanistan (AF)")
    await I.pressKey("End")
    await I.seeItemIsHighlighted("Zimbabwe (ZW)")
    await I.hoverItem("Zambia (ZM)")
    await I.seeItemIsHighlighted("Zambia (ZM)")
  })
})

test.describe("select / modal", () => {
  test.beforeEach(async ({ page }) => {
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
    await I.seeTriggerIsFocused()
  })

  test("modal: the list stays usable", async ({ controls }) => {
    await controls.bool("modal", true)

    await I.clickTrigger()
    await I.clickItem("Afghanistan (AF)")
    await I.seeValue(["AF"])
    await I.dontSeeContent()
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

test.describe("select / tab", () => {
  test("tab closes the list and moves to the element after the trigger", async ({ page }) => {
    await I.clickTrigger()
    await I.pressKey("ArrowDown")
    await I.pressKey("Tab")

    await I.dontSeeContent()
    await seeFocusAfterTrigger(page)
    await seeTriggerText(page, "Select option")
  })

  test("shift+tab closes the list and moves to the element before the trigger", async ({ page }) => {
    await I.clickTrigger()
    await I.pressKey("Shift+Tab")

    await I.dontSeeContent()
    await seeFocusBeforeTrigger(page)
  })

  test("tab skips the list when it renders right after the trigger", async ({ page }) => {
    await renderContentAfterTrigger(page)
    await I.clickTrigger()
    await I.pressKey("Tab")

    await I.dontSeeContent()
    await seeFocusAfterTrigger(page)
  })
})

test.describe("select / real focus", () => {
  test.beforeEach(async ({ controls }) => {
    await controls.bool("virtualFocus", false)
  })

  test("opening with the keyboard focuses the first item and arrows move focus", async () => {
    await I.focusTrigger()
    await I.pressKey("ArrowDown")
    await I.seeItemIsFocused("Andorra (AD)")
    await I.pressKey("ArrowDown")
    await I.seeItemIsFocused("United Arab Emirates (AE)")
    await I.pressKey("End")
    await I.seeItemIsHighlighted("Zimbabwe (ZW)")
    await I.seeItemIsFocused("Zimbabwe (ZW)")
  })

  test("opening with a value focuses the selected item", async () => {
    await I.focusTrigger()
    await I.pressKey("ArrowDown")
    await I.pressKey("ArrowDown")
    await I.pressKey("Enter")
    await I.seeTriggerIsFocused()
    await I.pressKey("Enter")
    await I.seeItemIsFocused("United Arab Emirates (AE)")
  })

  test("ArrowUp opens onto the last item", async () => {
    await I.focusTrigger()
    await I.pressKey("ArrowUp")
    await I.seeItemIsFocused("Zimbabwe (ZW)")
  })

  test("Escape closes without choosing and returns focus to the trigger", async ({ page }) => {
    await I.focusTrigger()
    await I.pressKey("ArrowDown")
    await I.seeItemIsFocused("Andorra (AD)")
    await I.pressKey("Escape")
    await I.dontSeeContent()
    await I.seeTriggerIsFocused()
    await seeTriggerText(page, "Select option")
  })

  test("typeahead moves focus", async () => {
    await I.focusTrigger()
    await I.pressKey("ArrowDown")
    await I.type("fra")
    await I.seeItemIsFocused("France (FR)")
  })

  test("the pointer moves focus and leaving the items returns it to the list", async ({ page }) => {
    await I.clickTrigger()
    await I.hoverItem("Afghanistan (AF)")
    await I.seeItemIsFocused("Afghanistan (AF)")
    await page.mouse.move(1, 1)
    await I.dontSeeHighlightedItem()
    await I.seeListIsFocused()
  })

  test("clicking an item selects it and returns focus to the trigger", async () => {
    await I.clickTrigger()
    await I.clickItem("Afghanistan (AF)")
    await I.dontSeeContent()
    await I.seeTriggerIsFocused()
  })

  test("tab closes the list and moves past the trigger", async ({ page }) => {
    await I.focusTrigger()
    await I.pressKey("ArrowDown")
    await I.seeItemIsFocused("Andorra (AD)")
    await I.pressKey("Tab")
    await I.dontSeeContent()
    await seeFocusAfterTrigger(page)
  })

  test("removing the focused item keeps focus in the list", async ({ page }) => {
    await I.focusTrigger()
    await I.pressKey("ArrowDown")
    await I.seeItemIsFocused("Andorra (AD)")
    await dropFocusedElement(page, "remove")
    await I.seeContent()
    await I.seeListIsFocused()
    await I.pressKey("ArrowDown")
    await I.seeItemIsFocused("United Arab Emirates (AE)")
  })

  test("hiding the focused item keeps focus in the list", async ({ page }) => {
    await I.focusTrigger()
    await I.pressKey("ArrowDown")
    await I.seeItemIsFocused("Andorra (AD)")
    await dropFocusedElement(page, "hide")
    await I.seeContent()
    await I.seeListIsFocused()
  })

  test("space toggles an item and keeps focus on it in a multiple select", async ({ controls }) => {
    await controls.bool("multiple", true)
    await controls.bool("closeOnSelect", false)
    await I.focusTrigger()
    await I.pressKey("ArrowDown")
    await I.seeItemIsFocused("Andorra (AD)")
    await I.pressKey(" ")
    await I.seeItemIsSelected("Andorra (AD)")
    await I.seeItemIsFocused("Andorra (AD)")
  })
})

test.describe("select / tab in a dialog", () => {
  test("shift+tab keeps focus inside the dialog", async ({ page }) => {
    await page.goto("/select/in-dialog")
    await page.click("[data-dialog-trigger]")

    await I.clickTrigger()
    await I.pressKey("Shift+Tab")

    await I.dontSeeContent()
    await I.seeTriggerIsFocused()
  })
})

test.describe("select / press and release", () => {
  test("press the trigger, drag to an item and release to select it", async ({ page, ui }) => {
    await pressTrigger(page)
    await I.seeContent()

    await moveMouseToItem(page, "Angola")
    await I.seeItemIsHighlighted("Angola")
    await ui.mouseup()

    await I.dontSeeContent()
    await seeTriggerText(page, "Angola")
  })

  test("a quick click opens the list without selecting", async ({ page }) => {
    await I.clickTrigger()
    await I.seeContent()
    await seeTriggerText(page, "Select option")
  })

  test("releasing outside the list keeps it open", async ({ page, ui }) => {
    await pressTrigger(page)
    await ui.wait(500)
    await ui.mouseup()

    await I.seeContent()
    await seeTriggerText(page, "Select option")
  })

  test("in multiple mode, a drag selects the item once and keeps the list open", async ({ controls }) => {
    await controls.bool("multiple", true)
    await controls.bool("closeOnSelect", false)

    await I.dragToItem("Angola")

    await I.seeContent()
    await I.seeItemIsSelected("Angola")
  })
})

test.describe("select / press and release over the aligned item", () => {
  test.beforeEach(async ({ page }) => {
    // The page has a select at the top, middle and bottom; the raw mouse helpers press the first trigger
    I = new SelectModel({ page, label: "Top" })
    await page.goto("/select/align-item-with-trigger")
  })

  test("a quick press does not select the item that opened under the pointer", async ({ page, ui }) => {
    await pressTrigger(page)
    await ui.mouseup()

    await I.seeContent()
  })

  test("a quick press that jiggles on the item under the pointer does not select it", async ({ page, ui }) => {
    await pressTrigger(page)
    await nudgeMouse(page, { x: 10, y: 6 })
    await ui.mouseup()

    await I.seeContent()
  })

  test("a quick drag to a neighbouring item selects it", async ({ page }) => {
    await I.dragToItem("Plum")

    await I.dontSeeContent()
    await seeTriggerText(page, "Plum")
  })

  test("holding still before releasing selects the item under the pointer", async ({ page, ui }) => {
    await pressTrigger(page)
    await ui.wait(500)
    await ui.mouseup()

    await I.dontSeeContent()
  })
})

// Grouped order: Fruit (Apple, Apricot, Banana, Cherry), Vegetable (Avocado, Asparagus, Broccoli, Carrot, Celery*)
test.describe("select / grouped", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/select/grouped")
  })

  test("should have no accessibility violation", async () => {
    await I.checkAccessibility()
  })

  test("should navigate in grouped order", async () => {
    await I.clickTrigger()
    await I.pressKey("ArrowDown")
    await I.seeItemIsHighlighted("Apple")

    await I.pressKey("ArrowDown")
    await I.seeItemIsHighlighted("Apricot")

    await I.pressKey("ArrowDown")
    await I.seeItemIsHighlighted("Banana")

    await I.pressKey("ArrowDown")
    await I.seeItemIsHighlighted("Cherry")

    await I.pressKey("ArrowDown")
    await I.seeItemIsHighlighted("Avocado")

    await I.pressKey("End")
    await I.seeItemIsHighlighted("Carrot")
    await I.pressKey("Home")
    await I.seeItemIsHighlighted("Apple")
  })

  test("should cycle typeahead matches in grouped order", async () => {
    await I.clickTrigger()
    await I.type("a")
    await I.seeItemIsHighlighted("Apple")

    await I.type("a")
    await I.seeItemIsHighlighted("Apricot")

    await I.type("a")
    await I.seeItemIsHighlighted("Avocado")

    await I.type("a")
    await I.seeItemIsHighlighted("Asparagus")

    await I.type("a")
    await I.seeItemIsHighlighted("Apple")
  })

  test("should cycle selected value with typeahead in grouped order", async () => {
    await I.focusTrigger()
    await I.type("a")
    await I.seeItemIsSelected("Apple")

    await I.type("a")
    await I.seeItemIsSelected("Apricot")

    await I.type("a")
    await I.seeItemIsSelected("Avocado")
  })
})

test.describe("select / change reasons", () => {
  let reasons: Record<string, unknown[]>

  test.beforeEach(async ({ page }) => {
    reasons = trackReasons(page)
  })

  test("reports pointer when hovering an item", async () => {
    await I.clickTrigger()
    await I.hoverItem("Albania")
    await seeLastReason(reasons, "onHighlightChange", "pointer")
  })

  test("reports keyboard when moving with the arrow keys", async () => {
    await I.focusTrigger()
    await I.pressKey("Enter")
    await I.pressKey("ArrowDown")
    await seeLastReason(reasons, "onHighlightChange", "keyboard")
  })

  test("reports typeahead when typing in the open list", async () => {
    await I.clickTrigger()
    await I.type("Can")
    await seeLastReason(reasons, "onHighlightChange", "typeahead")
  })

  test("reports form-reset when the form is reset", async ({ page }) => {
    await I.clickTrigger()
    await I.clickItem("Albania")
    await seeLastReason(reasons, "onChange", "item-select")

    await resetForm(page)
    await seeLastReason(reasons, "onChange", "form-reset")
  })
})

test.describe("select / form", () => {
  test.beforeEach(async ({ page }) => {
    I = new SelectModel({ page })
    await page.goto("/select/basic")
  })

  test("[disabled] doesn't open", async ({ controls }) => {
    await controls.bool("disabled", true)
    await I.clickTrigger({ force: true })
    await I.dontSeeContent()
  })

  test("[readOnly] typing and arrows keep the value and the list closed", async ({ page, controls }) => {
    await controls.bool("readOnly", true)
    await I.focusTrigger()
    await I.pressKey("ArrowRight")
    await I.pressKey("a")
    await I.pressKey("Enter")
    await I.dontSeeContent()
    await seeTriggerText(page, "Select option")
  })

  test("[required] the form is valid only once an item is chosen", async ({ page, controls }) => {
    await controls.bool("required", true)
    const isValid = () => page.locator("form").evaluate((form: HTMLFormElement) => form.checkValidity())
    expect(await isValid()).toBe(false)

    await I.selectOption("Angola")
    await expect.poll(isValid).toBe(true)
  })

  test("Enter opens the list again after a drag selection", async () => {
    await I.dragToItem("Angola")
    await I.dontSeeContent()
    await I.seeTriggerIsFocused()
    await I.pressKey("Enter")
    await I.seeContent()
  })
})
