import { ComboboxModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: ComboboxModel

test.describe("combobox / default open", () => {
  test.beforeEach(async ({ page }) => {
    I = new ComboboxModel({ page })
    await page.goto("/combobox/default-open")
  })

  test("starts open without taking focus", async () => {
    await I.seeContent()
    await I.dontSeeInputIsFocused()
    await I.dontSeeHighlightedItem()
  })

  test("typing filters the list it started with", async () => {
    await I.clickInput()
    await I.type("mala")
    await I.seeItems(["Malawi", "Malaysia"])

    await I.pressKey("Enter")
    await I.seeInputValue("Malawi")
    await I.dontSeeContent()
  })

  test("clicking an item chooses it", async () => {
    await I.clickItem("Canada")
    await I.dontSeeContent()
    await I.seeInputValue("Canada")
  })

  test("clicking outside closes it", async () => {
    await I.seeContent()
    await I.clickOutside()
    await I.dontSeeContent()
  })
})
