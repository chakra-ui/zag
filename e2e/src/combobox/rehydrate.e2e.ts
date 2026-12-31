import { ComboboxModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"
import { mockSwapiPeople } from "./_swapi"

let I: ComboboxModel

test.describe("combobox / rehydrate", () => {
  test.beforeEach(async ({ page }) => {
    I = new ComboboxModel({ page })
    await mockSwapiPeople(page)
    await page.goto("/combobox/rehydrate")
  })

  test("shows the label of a value set before its item loads", async () => {
    await I.seeInputValue("C-3PO")
    await I.dontSeeContent()

    await I.clickTrigger()
    await I.seeItemIsChecked("C-3PO")
  })

  test("the chosen label survives results that don't include it", async () => {
    await I.seeInputValue("C-3PO")

    await I.fillInput("lan")
    await I.seeItems(["Lando Calrissian"])

    await I.clickOutside()
    await I.dontSeeContent()
    await I.seeInputValue("C-3PO")
  })
})
