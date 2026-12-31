import { ComboboxModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: ComboboxModel

// The created item isn't in the list until it's refreshed
test.describe("combobox / creatable refetch", () => {
  test.beforeEach(async ({ page }) => {
    I = new ComboboxModel({ page })
    await page.goto("/combobox/creatable-refetch")

    await I.focusInput()
    await I.type("Perf")
    await I.clickItem('Create "Perf"')
    await I.dontSeeContent()
  })

  test("a created item keeps its text before and after the list has it", async ({ ui }) => {
    await ui.see('value: ["perf"]')
    await I.seeInputValue("Perf")

    await ui.clickButton("Refresh items")
    await I.seeInputValue("Perf")

    await I.clickTrigger()
    await I.seeItemIsChecked("Perf")
  })

  test("Escape brings back the text of a created item the list doesn't have", async ({ ui }) => {
    await I.type("orm")
    await I.seeContent()

    await I.pressKey("Escape")
    await I.dontSeeContent()
    await I.seeInputValue("Perf")
    await ui.see('value: ["perf"]')
  })

  test("doesn't offer to create the same item again", async () => {
    await I.type("s")
    await I.seeItem('Create "Perfs"')

    await I.pressKey("Backspace")
    await I.dontSeeItem('Create "Perf"')
  })

  test("choosing another item replaces the created text", async ({ ui }) => {
    await I.clickTrigger()
    await I.clickItem("Bug")
    await I.seeInputValue("Bug")
    await ui.see('value: ["bug"]')
  })
})
