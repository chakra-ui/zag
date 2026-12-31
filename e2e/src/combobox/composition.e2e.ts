import { ComboboxModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: ComboboxModel

test.describe("combobox / composition", () => {
  test.beforeEach(async ({ page }) => {
    I = new ComboboxModel({ page })
    await page.goto("/combobox/basic")
  })

  test("the first composed character stays when it opens the list", async ({ page, ui }) => {
    await I.focusInput()
    await I.setComposition("z")

    await I.seeContent()
    await ui.seeKeepsValue(page.locator("[data-combobox-input]"), "z")
  })

  test("composed text stays when the highlight moves", async ({ page, ui }) => {
    await I.focusInput()
    await I.setComposition("z")
    await I.setComposition("za")

    await I.hoverItem("Zambia")
    await I.seeItemIsHighlighted("Zambia")

    await ui.seeKeepsValue(page.locator("[data-combobox-input]"), "za")
  })

  test("the list filters once the composition ends", async () => {
    await I.focusInput()
    await I.setComposition("zam")
    await I.seeItem("Canada")

    await I.commitComposition("zam")

    await I.seeInputValue("zam")
    await I.dontSeeItem("Canada")
    await I.seeItem("Zambia")
  })

  test("a composition that ends empty leaves the input empty", async () => {
    await I.focusInput()
    await I.setComposition("z")
    await I.setComposition("")

    await I.seeInputValue("")
  })

  test("picking an item replaces the composed text", async () => {
    await I.focusInput()
    await I.setComposition("za")
    await I.clickItem("Zambia")

    await I.dontSeeContent()
    await I.seeInputValue("Zambia")
  })

  test("Enter that confirms composed text doesn't choose the highlighted item", async () => {
    await I.focusInput()
    await I.pressKey("ArrowDown")
    await I.seeItemIsHighlighted("Zambia")

    await I.setComposition("za")
    await I.pressKey("Enter")

    await I.seeContent()
    await I.seeInputValue("za")
  })

  test("arrow keys that pick a candidate don't move the highlight", async () => {
    await I.focusInput()
    await I.pressKey("ArrowDown")
    await I.setComposition("za")
    await I.hoverItem("Canada")
    await I.seeItemIsHighlighted("Canada")

    await I.pressKey("ArrowDown")
    await I.pressKey("ArrowDown")
    await I.seeItemIsHighlighted("Canada")
    await I.seeInputValue("za")
  })
})
