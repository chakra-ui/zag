import { MenuModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"

const seeSelectedValue = (page: Page, value: string) =>
  expect(page.getByRole("status", { name: "Selected item" })).toHaveText(value)

let I: MenuModel

test.describe("menu / virtualized", () => {
  test.beforeEach(async ({ page }) => {
    I = new MenuModel({ page })
    await page.goto("/menu/virtualized")
    await I.focusTrigger()
    await I.pressKey("Enter")
    // Opening highlights the first item; wait for it before pressing more keys
    await I.seeHighlightedItem("Item 0")
  })

  test("arrow keys reach items below the rendered rows", async () => {
    await I.pressKey("ArrowDown", 20)
    await I.seeHighlightedItem("Item 20")
    await I.seeHighlightedItemIsInView()
  })

  test("End and Home reach the ends of the list", async () => {
    await I.pressKey("End")
    await I.seeHighlightedItem("Item 999")
    await I.seeHighlightedItemIsInView()

    await I.pressKey("Home")
    await I.seeHighlightedItem("Item 0")
    await I.seeHighlightedItemIsInView()
  })

  test("typeahead finds an item that isn't rendered", async () => {
    await I.type("Item 500")
    await I.seeHighlightedItem("Item 500")
    await I.seeHighlightedItemIsInView()
  })

  test("selects an item reached with the keyboard", async ({ page }) => {
    await I.pressKey("End")
    await I.pressKey("ArrowUp")
    await I.pressKey("Enter")
    await seeSelectedValue(page, "item-998")
  })
})
