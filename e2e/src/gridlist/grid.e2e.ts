import { GridListModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: GridListModel

test.describe("gridlist / grid keyboard", () => {
  test.beforeEach(async ({ page }) => {
    I = new GridListModel({ page })
    await page.goto("/gridlist/grid")
  })

  test("should tab into the first item when nothing is selected", async () => {
    await I.clickLabel()
    await I.pressKey("Tab")
    await I.seeItemIsFocused("Apple")

    await I.pressKey("ArrowRight")
    await I.seeItemIsFocused("Banana")

    await I.pressKey("ArrowDown")
    await I.seeItemIsFocused("Lemon")
  })

  test("should tab back to the last focused item", async () => {
    await I.clickItem("Lemon")
    await I.pressKey("Tab")
    await I.dontSeeItemIsFocused("Lemon")

    await I.pressKey("Shift+Tab")
    await I.seeItemIsFocused("Lemon")

    await I.pressKey("ArrowRight")
    await I.seeItemIsFocused("Mango")
  })

  test("should tab into the selected item after the focus is lost", async ({ ui }) => {
    await I.clickItem("Mango")
    await ui.moveCursorTo({ x: 0, y: 0 })
    await I.clickOutside()

    await I.clickLabel()
    await I.pressKey("Tab")
    await I.seeItemIsFocused("Mango")

    await I.pressKey("ArrowDown")
    await I.seeItemIsFocused("Pineapple")
  })
})
