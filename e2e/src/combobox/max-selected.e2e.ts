import { ComboboxModel } from "@zag-js/testing/playwright"
import { expect, test } from "../../_test"

let I: ComboboxModel

test.describe("combobox / max selected", () => {
  test.beforeEach(async ({ page }) => {
    I = new ComboboxModel({ page })
    await page.goto("/combobox/max-selected")
    await I.clickTrigger()
  })

  test("disables the other items once the max is reached", async () => {
    await I.clickItem("Zambia")
    await I.clickItem("Benin")

    await I.seeItemIsDisabled("Canada")
    await I.dontSeeItemIsDisabled("Zambia")
  })

  test("blocks selecting past the max with the keyboard and says why", async ({ ui }) => {
    await I.clickItem("Zambia")
    await I.clickItem("Benin")

    await I.focusInput()
    await I.pressKey("ArrowDown")
    await I.seeItemIsHighlighted("Canada")
    await I.pressKey("Enter")

    await I.dontSeeItemIsSelected("Canada")
    await expect(ui.liveRegion("assertive").filter({ hasText: "Only 2 items can be selected" })).toHaveCount(1)
  })

  test("frees a slot when an item is deselected", async () => {
    await I.clickItem("Zambia")
    await I.clickItem("Benin")

    await I.clickItem("Benin")
    await I.dontSeeItemIsDisabled("Canada")
  })

  test("disables select-all when it would pass the max", async () => {
    await I.seeItemIsDisabled("Select all")
  })
})
