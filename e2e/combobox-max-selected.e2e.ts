import { expect, test } from "./_test"
import { ComboboxModel } from "./models/combobox.model"

let I: ComboboxModel

test.describe("combobox / max selected", () => {
  test.beforeEach(async ({ page }) => {
    I = new ComboboxModel(page)
    await I.goto("/combobox/max-selected")
    await I.clickTrigger()
  })

  test("disables the other items once the max is reached", async () => {
    await I.clickItem("Zambia")
    await I.clickItem("Benin")

    await I.seeItemIsDisabled("Canada")
    await I.seeItemIsEnabled("Zambia")
  })

  test("blocks selecting past the max with the keyboard and says why", async () => {
    await I.clickItem("Zambia")
    await I.clickItem("Benin")

    await I.focusInput()
    await I.pressKey("ArrowDown")
    await I.seeItemIsHighlighted("Canada")
    await I.pressKey("Enter")

    await I.seeItemIsNotSelected("Canada")
    await I.seeAnnouncement("Only 2 items can be selected")
  })

  test("frees a slot when an item is deselected", async () => {
    await I.clickItem("Zambia")
    await I.clickItem("Benin")

    await I.clickItem("Benin")
    await I.seeItemIsEnabled("Canada")
  })

  test("disables select-all when it would pass the max", async () => {
    await expect(I.selectAll).toHaveAttribute("aria-disabled", "true")
  })
})
