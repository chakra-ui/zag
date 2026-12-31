import { ComboboxModel } from "@zag-js/testing/playwright"
import { expect, test } from "../../_test"

let I: ComboboxModel

test.describe("combobox / highlight", () => {
  test.beforeEach(async ({ page }) => {
    I = new ComboboxModel({ page })
    await page.goto("/combobox/basic")
  })

  test("aria-activedescendant follows the highlight after filtering", async () => {
    await I.focusInput()
    await I.type("mal")
    await I.seeItemIsHighlighted("Malawi")
    await I.seeHighlightedItemIsActiveDescendant()

    await I.pressKey("ArrowDown")
    await I.seeItemIsHighlighted("Malaysia")
    await I.seeHighlightedItemIsActiveDescendant()
  })

  test("End keeps its highlight when the scroll moves items under a resting pointer", async () => {
    await I.clickTrigger()
    await I.hoverItem("Canada")
    await I.seeItemIsHighlighted("Canada")

    await I.pressKey("End")
    await I.seeItemIsHighlighted("Tunisia")
    await I.seeItemIsInView("Tunisia")
  })

  test("after keyboard scroll, hover still moves the highlight", async () => {
    await I.clickTrigger()
    await I.hoverItem("Canada")
    await I.pressKey("End")
    await I.seeItemIsHighlighted("Tunisia")

    await I.hoverItem("Tonga")
    await I.seeItemIsHighlighted("Tonga")
  })

  test("moving the pointer off an item clears its highlight", async ({ page }) => {
    await I.clickTrigger()
    await I.hoverItem("Canada")
    await I.seeItemIsHighlighted("Canada")

    await I.unhoverItem("Canada")
    await I.dontSeeHighlightedItem()
    await expect(page.getByRole("combobox", { name: "Select country" })).not.toHaveAttribute("aria-activedescendant")
  })

  test("arrow keys continue from the item under the pointer", async () => {
    await I.clickTrigger()
    await I.hoverItem("Canada")
    await I.seeItemIsHighlighted("Canada")

    await I.pressKey("ArrowDown")
    await I.seeItemIsHighlighted("United States")
  })

  test("[highlightOnHover=false] the pointer leaves the highlight alone", async ({ controls }) => {
    await controls.bool("highlightOnHover", false)
    await I.focusInput()
    await I.pressKey("ArrowDown")
    await I.seeItemIsHighlighted("Zambia")

    await I.hoverItem("Canada")
    await I.seeItemIsHighlighted("Zambia")

    await I.clickItem("Canada")
    await I.seeInputValue("Canada")
  })

  test("the trigger opens the list without a highlight when nothing is chosen", async () => {
    await I.clickTrigger()
    await I.seeContent()
    await I.dontSeeHighlightedItem()
  })

  test("typing moves the highlight to the new first match", async () => {
    await I.focusInput()
    await I.type("mal")
    await I.pressKey("ArrowDown", 2)
    await I.seeItemIsHighlighted("Maldives")

    await I.type("t")
    await I.seeItemIsHighlighted("Malta")
  })

  test("[autoHighlight=false] typing highlights nothing until an arrow key", async ({ controls }) => {
    await controls.bool("autoHighlight", false)
    await I.focusInput()
    await I.type("mal")
    await I.seeItems(["Malawi", "Malaysia", "Maldives", "Mali", "Malta"])
    await I.dontSeeHighlightedItem()

    await I.pressKey("ArrowDown")
    await I.seeItemIsHighlighted("Malawi")
  })

  test("reopening forgets the item highlighted last time", async () => {
    await I.clickTrigger()
    await I.pressKey("ArrowDown", 3)
    await I.seeItemIsHighlighted("Canada")
    await I.pressKey("Escape")
    await I.dontSeeContent()

    await I.clickTrigger()
    await I.seeContent()
    await I.dontSeeHighlightedItem()
  })
})
