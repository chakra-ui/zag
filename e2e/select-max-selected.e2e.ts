import { expect, test } from "./_test"
import { SelectModel } from "./models/select.model"

let I: SelectModel

test.describe("select / max selected", () => {
  test.beforeEach(async ({ page }) => {
    I = new SelectModel(page)
    await I.goto("/select/max-selected")
    await I.clickTrigger()
  })

  test("disables the other items once the max is reached", async () => {
    await I.clickItem("Andorra")
    await I.clickItem("United Arab Emirates")

    await I.seeItemIsDisabled("Afghanistan")
    await I.seeItemIsEnabled("Andorra")
  })

  test("blocks selecting past the max with the keyboard", async () => {
    await I.clickItem("Andorra")
    await I.clickItem("United Arab Emirates")

    await I.hoverItem("Afghanistan")
    await I.pressKey("Enter")
    await I.seeTriggerHasText("2 selected")
  })

  test("frees a slot when an item is deselected", async () => {
    await I.clickItem("Andorra")
    await I.clickItem("United Arab Emirates")

    await I.clickItem("Andorra")
    await I.seeItemIsEnabled("Afghanistan")
  })

  test("disables select-all when it would pass the max", async () => {
    await expect(I.selectAll).toHaveAttribute("aria-disabled", "true")
  })
})
