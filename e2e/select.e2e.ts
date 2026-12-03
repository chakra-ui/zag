import { expect, test } from "./_test"
import { SelectModel } from "./models/select.model"

let I: SelectModel

test.beforeEach(async ({ page }) => {
  I = new SelectModel(page)
  await I.goto()
})

test.describe("accessibility", () => {
  test("should have no accessibility violation", async () => {
    await I.checkAccessibility()
  })

  test("clicking the label should focus the trigger without opening the native picker", async () => {
    await I.watchNativePicker()
    await I.clickLabel()
    await I.seeNativePickerIsClosed()
    await I.seeTriggerIsFocused()
  })
})

test.describe("pointer", () => {
  test("should toggle select", async () => {
    await I.clickTrigger()
    await I.seeDropdown()

    await I.clickTrigger()
    await I.dontSeeDropdown()
  })

  test("should deselect", async () => {
    await I.controls.bool("deselectable", true)

    await I.clickTrigger()
    await I.clickItem("Albania")

    await I.clickTrigger()
    await I.clickItem("Albania")

    await I.seeTriggerHasText("Select option")
  })

  test("clicking clear trigger should return focus", async () => {
    await I.clickTrigger()

    await I.clickItem("Albania")
    await I.seeTriggerHasText("Albania")

    await I.clickClearTrigger()

    await I.seeTriggerIsFocused()
    await I.seeTriggerHasText("Select option")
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
    await I.seeItemInViewport("Afghanistan")
  })

  test("should navigate on arrow up", async () => {
    await I.clickTrigger()
    await I.pressKey("ArrowUp", 3)
    await I.seeItemIsHighlighted("South Africa")
    await I.seeItemInViewport("South Africa")
  })

  test("should navigate on home/end", async () => {
    await I.clickTrigger()
    await I.pressKey("End")

    await I.seeItemIsHighlighted("Zimbabwe")
    await I.seeItemInViewport("Zimbabwe")

    await I.pressKey("Home")
    await I.seeItemIsHighlighted("Andorra")
    await I.seeItemInViewport("Andorra")
  })

  test("should navigate on page down/up", async () => {
    await I.clickTrigger()
    await I.pressKey("Home")
    await I.seeItemAtIndexIsHighlighted(0)

    await I.pressKey("PageDown")
    await I.seeItemAtIndexIsHighlighted(10)

    await I.pressKey("PageDown")
    await I.seeItemAtIndexIsHighlighted(20)

    await I.pressKey("PageUp")
    await I.seeItemAtIndexIsHighlighted(10)

    await I.pressKey("PageUp", 2)
    await I.seeItemAtIndexIsHighlighted(0)

    await I.pressKey("End")
    await I.pressKey("PageDown")
    await I.seeItemIsHighlighted("Zimbabwe")
    await I.seeItemInViewport("Zimbabwe")
  })

  test("should navigate on typeahead", async () => {
    await I.clickTrigger()
    await I.type("Cy")
    await I.seeItemIsHighlighted("Cyprus")
    await I.seeItemInViewport("Cyprus")
  })

  test("should loop through the options when loop is enabled", async () => {
    await I.controls.bool("loopFocus")

    await I.focusTrigger()
    await I.pressKey("Enter")
    await I.seeDropdownIsFocused()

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
    await I.dontSeeDropdown()
  })
})

test.describe("keyboard / select", () => {
  test("should select on enter", async () => {
    await I.clickTrigger()
    await I.pressKey("ArrowDown")
    await I.pressKey("Enter")
    await I.seeItemIsChecked("Andorra")
    await I.seeTriggerHasText("Andorra")
    await I.seeTriggerIsFocused()
  })

  test("should select on space", async () => {
    await I.clickTrigger()
    await I.pressKey("ArrowDown")
    await I.pressKey(" ")
    await I.seeItemIsChecked("Andorra")
    await I.seeTriggerHasText("Andorra")
    await I.seeTriggerIsFocused()
  })

  test("should close on select", async () => {
    await I.clickTrigger()
    await I.pressKey("ArrowDown")
    await I.pressKey("Enter")
    await I.dontSeeDropdown()
    await I.seeTriggerIsFocused()
  })

  test("should not close on closeOnSelect = false", async () => {
    await I.controls.bool("closeOnSelect", false)
    await I.clickTrigger()
    await I.pressKey("ArrowDown")
    await I.pressKey("Enter")
    await I.seeDropdown()
  })
})

test.describe("open / blur", () => {
  test("should close on outside click", async () => {
    await I.clickTrigger()
    await I.seeDropdown()

    await I.clickOutside()
    await I.dontSeeDropdown()
  })

  test("should close on blur - no selection", async () => {
    await I.clickTrigger()
    await I.pressKey("ArrowDown", 3)
    await I.clickOutside()
    await I.dontSeeDropdown()
    await I.seeTriggerHasText("Select option")
  })
})

test.describe("focused / open", () => {
  test("should open the select with enter key", async () => {
    await I.focusTrigger()
    await I.pressKey("Enter")
    await I.seeDropdown()
  })

  test("should open the select with space key", async () => {
    await I.focusTrigger()
    await I.pressKey(" ")
    await I.seeDropdown()
  })

  test("should open with down arrow keys + highlight first option", async () => {
    await I.focusTrigger()
    await I.pressKey("ArrowDown")
    await I.seeDropdown()
    await I.seeItemIsHighlighted("Andorra")
  })

  test("should open with up arrow keys  + highlight last option", async () => {
    await I.focusTrigger()
    await I.pressKey("ArrowUp")
    await I.seeDropdown()
    await I.seeItemIsHighlighted("Zimbabwe")
  })
})

test.describe("closed state + keyboard selection", () => {
  test("should select last option on arrow left", async () => {
    await I.focusTrigger()
    await I.pressKey("ArrowLeft")
    await I.seeItemIsChecked("Zimbabwe")
  })

  test("should select first option on arrow right", async () => {
    await I.focusTrigger()
    await I.pressKey("ArrowRight")
    await I.seeItemIsChecked("Andorra")
  })

  test("should select next options on arrow right", async () => {
    await I.focusTrigger()

    await I.pressKey("ArrowRight")
    await I.seeItemIsChecked("Andorra")

    await I.pressKey("ArrowRight")
    await I.seeItemIsChecked("United Arab Emirates")

    await I.pressKey("ArrowRight")
    await I.seeItemIsChecked("Afghanistan")
  })

  test("should select with typeahead", async () => {
    await I.focusTrigger()
    await I.type("Nigeri")
    await I.seeItemIsChecked("Nigeria")
  })

  test("should cycle selected value with typeahead", async ({ page }) => {
    await I.focusTrigger()

    await I.type("P")
    await I.seeItemIsChecked("Panama")

    await I.type("P")
    await I.seeItemIsChecked("Peru")

    await I.type("P")
    await I.seeItemIsChecked("Papua New Guinea")

    await page.waitForTimeout(350)
    await I.type("K")
    await I.seeItemIsChecked("Kenya")
  })
})

test.describe("hidden select / autofill", () => {
  test("should sync value when hidden select changes externally (e.g. autofill)", async () => {
    await I.seeTriggerHasText("Select option")

    // Simulate browser autofill: native select value changes + change event fires
    await I.autofill("AL")

    // Component should sync and display the new value
    await I.seeTriggerHasText("Albania (AL)")
  })
})

test.describe("multiple", () => {
  test("should select multiple items", async () => {
    await I.controls.bool("multiple", true)
    await I.controls.bool("closeOnSelect", false)

    await I.clickTrigger()
    await I.clickItem("Andorra")
    await I.clickItem("Algeria")

    await I.seeTriggerHasText("Andorra (AD), Algeria (DZ)")
  })
})

test.describe("compositions", () => {
  test("controlled-ignore should keep selectedItems aligned with controlled value", async ({ page }) => {
    await I.goto("/select/controlled-ignore")
    await I.clickTrigger()
    await I.clickItem("Vue")

    const selectedItems = page.getByTestId("selected-items")
    await expect(selectedItems).toContainText("React")
    await expect(selectedItems).not.toContainText("Vue")
  })

  test("external value change should keep item selection in sync", async ({ page }) => {
    await I.goto("/select/external-value-change")
    await page.getByTestId("filter-vue-button").click()
    await page.getByTestId("set-solid-button").click()

    await I.seeTriggerHasText("Solid")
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
    await I.seeItemInViewport("Zimbabwe (ZW)")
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

test.describe("select / tab", () => {
  test("tab closes the list and moves to the element after the trigger", async () => {
    await I.clickTrigger()
    await I.pressKey("ArrowDown")
    await I.pressKey("Tab")

    await I.dontSeeDropdown()
    await I.seeFocusAfterTrigger()
    await I.seeTriggerHasText("Select option")
  })

  test("shift+tab closes the list and moves to the element before the trigger", async () => {
    await I.clickTrigger()
    await I.pressKey("Shift+Tab")

    await I.dontSeeDropdown()
    await I.seeFocusBeforeTrigger()
  })

  test("tab skips the list when it renders right after the trigger", async () => {
    await I.renderContentAfterTrigger()
    await I.clickTrigger()
    await I.pressKey("Tab")

    await I.dontSeeDropdown()
    await I.seeFocusAfterTrigger()
  })
})

test.describe("select / tab in a dialog", () => {
  test("shift+tab keeps focus inside the dialog", async ({ page }) => {
    await I.goto("/select/in-dialog")
    await page.click("[data-dialog-trigger]")

    await I.clickTrigger()
    await I.pressKey("Shift+Tab")

    await I.dontSeeDropdown()
    await I.seeTriggerIsFocused()
  })
})

test.describe("select / press and release", () => {
  test("press the trigger, drag to an item and release to select it", async () => {
    await I.pressTrigger()
    await I.seeDropdown()

    await I.dragToItem("Angola")
    await I.seeItemIsHighlighted("Angola")
    await I.releaseMouse()

    await I.dontSeeDropdown()
    await I.seeTriggerHasText("Angola")
  })

  test("a quick click opens the list without selecting", async () => {
    await I.clickTrigger()
    await I.seeDropdown()
    await I.seeTriggerHasText("Select option")
  })

  test("releasing outside the list keeps it open", async () => {
    await I.pressTrigger()
    await I.holdFor(500)
    await I.releaseMouse()

    await I.seeDropdown()
    await I.seeTriggerHasText("Select option")
  })

  test("in multiple mode, a drag selects the item once and keeps the list open", async () => {
    await I.controls.bool("multiple", true)
    await I.controls.bool("closeOnSelect", false)

    await I.pressTrigger()
    await I.dragToItem("Angola")
    await I.releaseMouse()

    await I.seeDropdown()
    await I.seeItemIsChecked("Angola")
  })
})

test.describe("select / press and release over the aligned item", () => {
  test.beforeEach(async () => {
    await I.goto("/select/align-item-with-trigger")
  })

  test("a quick press does not select the item that opened under the pointer", async () => {
    await I.pressTrigger()
    await I.releaseMouse()

    await I.seeDropdown()
  })

  test("a quick press that jiggles on the item under the pointer does not select it", async () => {
    await I.pressTrigger()
    await I.nudgeMouse(10, 6)
    await I.releaseMouse()

    await I.seeDropdown()
  })

  test("a quick drag to a neighbouring item selects it", async () => {
    await I.pressTrigger()
    await I.dragToItem("Plum")
    await I.releaseMouse()

    await I.dontSeeDropdown()
    await I.seeTriggerHasText("Plum")
  })

  test("holding still before releasing selects the item under the pointer", async () => {
    await I.pressTrigger()
    await I.holdFor(500)
    await I.releaseMouse()

    await I.dontSeeDropdown()
  })
})

// Grouped order: Fruit (Apple, Apricot, Banana, Cherry), Vegetable (Avocado, Asparagus, Broccoli, Carrot, Celery*)
test.describe("select / grouped", () => {
  test.beforeEach(async ({ page }) => {
    I = new SelectModel(page)
    await I.goto("/select/grouped")
  })

  test("should have no accessibility violation", async () => {
    await I.checkAccessibility()
  })

  test("should navigate in grouped order", async () => {
    await I.clickTrigger()
    await I.pressKey("ArrowDown")
    await I.seeItemIsHighlighted("Apple")

    for (const item of ["Apricot", "Banana", "Cherry", "Avocado"]) {
      await I.pressKey("ArrowDown")
      await I.seeItemIsHighlighted(item)
    }

    await I.pressKey("End")
    await I.seeItemIsHighlighted("Carrot")
    await I.pressKey("Home")
    await I.seeItemIsHighlighted("Apple")
  })

  test("should cycle typeahead matches in grouped order", async () => {
    await I.clickTrigger()
    for (const item of ["Apple", "Apricot", "Avocado", "Asparagus", "Apple"]) {
      await I.type("a")
      await I.seeItemIsHighlighted(item)
    }
  })

  test("should cycle selected value with typeahead in grouped order", async () => {
    await I.focusTrigger()
    for (const item of ["Apple", "Apricot", "Avocado"]) {
      await I.type("a")
      await I.seeItemIsChecked(item)
    }
  })
})

test.describe("select / change reasons", () => {
  test("reports pointer when hovering an item", async () => {
    await I.clickTrigger()
    await I.hoverItem("Albania")
    await I.seeLastReason("onHighlightChange", "pointer")
  })

  test("reports keyboard when moving with the arrow keys", async () => {
    await I.focusTrigger()
    await I.pressKey("Enter")
    await I.pressKey("ArrowDown")
    await I.seeLastReason("onHighlightChange", "keyboard")
  })

  test("reports typeahead when typing in the open list", async () => {
    await I.clickTrigger()
    await I.type("Can")
    await I.seeLastReason("onHighlightChange", "typeahead")
  })

  test("reports form-reset when the form is reset", async () => {
    await I.clickTrigger()
    await I.clickItem("Albania")
    await I.seeLastReason("onChange", "item-select")

    await I.resetForm()
    await I.seeLastReason("onChange", "form-reset")
  })
})
