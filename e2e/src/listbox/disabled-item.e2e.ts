import { ListboxModel } from "@zag-js/testing/playwright"
import { test, type Page } from "../../_test"

/** Clicks an item with a modifier key held */
async function clickItemHolding(page: Page, key: "Shift" | "ControlOrMeta", label: string) {
  await page.keyboard.down(key)
  await I.clickItem(label)
  await page.keyboard.up(key)
}

let I: ListboxModel

test.describe("listbox / disabled item", () => {
  test.beforeEach(async ({ page }) => {
    I = new ListboxModel({ page })
    await page.goto("/listbox/disabled-item")
  })

  test("arrow keys skip the disabled item", async () => {
    await I.focusList()
    await I.seeItemIsHighlighted("Standard")
    await I.pressKey("ArrowDown", 3)
    await I.seeItemIsHighlighted("Store pickup")
  })

  test("clicking the disabled item doesn't select it", async () => {
    await I.clickItem("Same day", { force: true })
    await I.seeValue(["standard"])
  })

  test("[range] shift+arrow skips the disabled item", async ({ controls }) => {
    await controls.select("selectionMode", "extended")
    await I.clickItem("Standard")
    await I.pressKey("Shift+ArrowDown", 3)
    await I.seeItemIsHighlighted("Store pickup")
    await I.dontSeeItemIsSelected("Same day")
    await I.seeItemIsSelected("Store pickup")
  })

  test("[range] shift+click skips the disabled item", async ({ page, controls }) => {
    await controls.select("selectionMode", "extended")
    await I.clickItem("Standard")
    await clickItemHolding(page, "Shift", "Store pickup")
    await I.dontSeeItemIsSelected("Same day")
    await I.seeItemIsSelected("Store pickup")
  })

  test("[range] shift+End selects up to the last item, without the disabled one", async ({ controls }) => {
    await controls.select("selectionMode", "extended")
    await I.clickItem("Standard")
    await I.pressKey("Shift+End")
    await I.seeItemIsSelected("Store pickup")
    await I.dontSeeItemIsSelected("Same day")
  })

  test("[loop=false] arrow up stays on the first item", async () => {
    await I.focusList()
    await I.seeItemIsHighlighted("Standard")
    await I.pressKey("ArrowUp")
    await I.seeItemIsHighlighted("Standard")
  })

  test("[deselectable] Enter clears the chosen item", async () => {
    await I.focusList()
    await I.pressKey("Enter")
    await I.seeValue([])
  })

  test("[deselectable=false] Enter keeps the chosen item", async ({ controls }) => {
    await controls.bool("deselectable", false)
    await I.focusList()
    await I.pressKey("Enter")
    await I.seeValue(["standard"])
  })
})
