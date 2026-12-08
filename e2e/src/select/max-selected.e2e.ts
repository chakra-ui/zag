import { SelectModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"

let I: SelectModel

async function seeTriggerText(page: Page, text: string) {
  await expect(page.getByRole("combobox")).toContainText(text)
}

test.describe("select / max selected", () => {
  test.beforeEach(async ({ page }) => {
    I = new SelectModel({ page })
    await page.goto("/select/max-selected")
    await I.clickTrigger()
  })

  test("disables the other items once the max is reached", async () => {
    await I.clickItem("Andorra")
    await I.clickItem("United Arab Emirates")

    await I.seeItemIsDisabled("Afghanistan")
    await I.dontSeeItemIsDisabled("Andorra")
  })

  test("blocks selecting past the max with the keyboard", async ({ page }) => {
    await I.clickItem("Andorra")
    await I.clickItem("United Arab Emirates")

    await I.hoverItem("Afghanistan")
    await I.pressKey("Enter")
    await seeTriggerText(page, "2 selected")
  })

  test("frees a slot when an item is deselected", async () => {
    await I.clickItem("Andorra")
    await I.clickItem("United Arab Emirates")

    await I.clickItem("Andorra")
    await I.dontSeeItemIsDisabled("Afghanistan")
  })

  test("disables select-all when it would pass the max", async () => {
    await I.seeItemIsDisabled("Select all")
  })
})
