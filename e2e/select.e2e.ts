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

  test("typeahead: Space opens the select once the search on the trigger has ended", async () => {
    await I.focusTrigger()
    await I.type("Nigeri")
    await I.seeItemIsChecked("Nigeria")

    await I.wait(500)
    await I.pressKey("Space")
    await I.seeDropdown()
  })

  test("typeahead: Space selects the item found by typing once the search has ended", async () => {
    await I.clickTrigger()
    await I.seeDropdownIsFocused()
    await I.type("u")
    await I.seeItemIsHighlighted("United Arab Emirates")

    await I.wait(500)
    await I.pressKey("Space")
    await I.seeItemIsChecked("United Arab Emirates")
    await I.dontSeeDropdown()
  })

  test("typeahead: Space typed during a search doesn't select the item", async () => {
    await I.clickTrigger()
    await I.seeDropdownIsFocused()
    await I.type("q")
    await I.seeItemIsHighlighted("Qatar")

    // Come back to the item with the arrow keys, so typing its name doesn't move the highlight
    await I.wait(500)
    await I.pressKey("ArrowUp")
    await I.pressKey("ArrowDown")
    await I.seeItemIsHighlighted("Qatar")

    await I.type("qa ")
    await I.wait(200)
    await I.seeDropdown()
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
    await expect(page.locator("[data-part=item]", { hasText: "Solid" })).toHaveAttribute("data-state", "checked")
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

test.describe("select / disabled item", () => {
  test.beforeEach(async () => {
    await I.goto("/select/disabled-item")
  })

  test("opening by click highlights the first selected item that isn't disabled", async () => {
    await I.clickTrigger()
    await I.seeItemIsHighlighted("Cherry")
  })

  test("opening by keyboard highlights the first selected item that isn't disabled", async () => {
    await I.focusTrigger()
    await I.pressKey("Enter")
    await I.seeItemIsHighlighted("Cherry")
  })

  test("Enter keeps the highlighted item selected once it's disabled", async () => {
    await I.clickTrigger()
    await I.seeDropdownIsFocused()
    await I.pressKey("End")
    await I.seeItemIsHighlighted("Grape")
    await I.seeItemIsDisabled("Grape")

    await I.pressKey("Enter")
    await I.seeDropdown()
    await I.seeTriggerHasText("Banana, Cherry, Grape")
  })

  test("Space keeps the highlighted item selected once it's disabled", async () => {
    await I.clickTrigger()
    await I.seeDropdownIsFocused()
    await I.pressKey("End")
    await I.seeItemIsHighlighted("Grape")
    await I.seeItemIsDisabled("Grape")

    await I.pressKey("Space")
    await I.seeDropdown()
    await I.seeTriggerHasText("Banana, Cherry, Grape")
  })
})
