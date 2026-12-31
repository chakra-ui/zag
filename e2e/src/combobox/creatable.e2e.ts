import { ComboboxModel } from "@zag-js/testing/playwright"
import { expect, test } from "../../_test"

let I: ComboboxModel

test.describe("combobox / creatable", () => {
  test.beforeEach(async ({ page }) => {
    I = new ComboboxModel({ page })
    await page.goto("/combobox/creatable")
  })

  test("offers to create an item that doesn't exist", async () => {
    await I.focusInput()
    await I.type("Perf")
    await I.seeItems(['Create "Perf"'])

    await I.clickItem('Create "Perf"')
    await I.dontSeeContent()
    await I.seeInputValue("Perf")

    await I.clickTrigger()
    await I.seeItems(["Bug", "Feature", "Enhancement", "Documentation", "Perf"])
    await I.seeItemIsChecked("Perf")
  })

  test("doesn't offer to create an item that exists", async () => {
    await I.focusInput()
    await I.type("bug")
    await I.seeItems(["Bug"])
  })

  test("offers to create alongside partial matches", async () => {
    await I.focusInput()
    await I.type("Do")
    await I.seeItems(["Documentation", 'Create "Do"'])
  })

  test("Enter creates the item, shows progress, and creates it once", async ({ ui }) => {
    await I.focusInput()
    await I.type("Perf")
    await I.seeItemIsHighlighted('Create "Perf"')

    await I.pressKey("Enter", 2)
    await I.seeItem('Creating "Perf"')
    await I.seeInputValue("Perf")
    await I.dontSeeContent()
    await ui.see('value: ["perf"]')

    await I.clickTrigger()
    await I.seeItems(["Bug", "Feature", "Enhancement", "Documentation", "Perf"])
  })

  test("a failed create keeps the list open with the error, until the text changes", async ({ ui }) => {
    await I.focusInput()
    await I.type("xray")
    await I.pressKey("Enter")

    await ui.see('"xray" is reserved')
    await expect(ui.liveRegion("assertive").filter({ hasText: 'Couldn\'t create "xray"' })).toHaveCount(1)
    await I.seeInputValue("xray")
    await I.seeContent()

    await I.type("s")
    await I.seeItems(['Create "xrays"'])
    await ui.dontSee('"xray" is reserved')
  })

  test("typing while an item is being created cancels it", async ({ ui }) => {
    await I.focusInput()
    await I.type("Perf")
    await I.pressKey("Enter")
    await I.seeItem('Creating "Perf"')

    await I.type("s")
    await I.seeItems(['Create "Perfs"'])

    // longer than the example's save
    await ui.wait(1000)
    await ui.see("value: []")
    await I.seeInputValue("Perfs")
  })

  test("closing the list while an item is being created cancels it", async ({ ui }) => {
    await I.focusInput()
    await I.type("Perf")
    await I.pressKey("Enter")
    await I.seeItem('Creating "Perf"')

    await I.pressKey("Escape")
    await I.dontSeeContent()

    // longer than the example's save
    await ui.wait(1000)
    await ui.see("value: []")
    await I.seeInputValue("")
  })

  test("typing past a match highlights the create option", async ({ ui }) => {
    await I.focusInput()
    await I.type("bug")
    await I.seeItemIsHighlighted("Bug")

    await I.type("s")
    await I.seeItemIsHighlighted('Create "bugs"')

    await I.pressKey("Enter")
    await ui.see('value: ["bugs"]')
  })

  test("spaces around the text aren't part of the new item", async ({ ui }) => {
    await I.focusInput()
    await I.type("  Perf ")
    await I.seeItems(['Create "Perf"'])

    await I.pressKey("Enter")
    await ui.see('value: ["perf"]')
    await I.seeInputValue("Perf")
  })

  test("the arrow keys reach it after the matches", async () => {
    await I.focusInput()
    await I.type("Do")
    await I.seeItemIsHighlighted("Documentation")

    await I.pressKey("ArrowDown")
    await I.seeItemIsHighlighted('Create "Do"')
    await I.seeHighlightedItemIsActiveDescendant()

    await I.pressKey("ArrowDown")
    await I.seeItemIsHighlighted("Documentation")
  })
})
