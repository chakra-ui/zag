import { ListboxModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"
import { isInViewport } from "../../_utils"

/** Clicks the empty area beside the list, then tabs into it */
async function tabToContent(page: Page) {
  await page.click("main.listbox", { position: { x: 300, y: 30 }, force: true })
  await page.keyboard.press("Tab")
  await I.seeListIsFocused()
}

/** Clicks an item with a modifier key held */
async function clickItemHolding(page: Page, key: "Shift" | "ControlOrMeta", label: string) {
  await page.keyboard.down(key)
  await I.clickItem(label)
  await page.keyboard.up(key)
}

const item = (page: Page, label: string) => page.locator("[data-listbox-item]", { hasText: label })

async function seeItemInView(page: Page, label: string) {
  expect(await isInViewport(page.locator("[data-listbox-content]"), item(page, label))).toBe(true)
}

let I: ListboxModel

test.describe("listbox", () => {
  test.beforeEach(async ({ page }) => {
    I = new ListboxModel({ page })
    await page.goto("/listbox/basic")
  })

  test("should have no accessibility violation", async () => {
    await I.checkAccessibility()
  })

  test("no highlighted item, arrow down", async ({ page }) => {
    await tabToContent(page)
    await I.seeItemIsHighlighted("Andorra")
    await I.pressKey("ArrowDown")
    await I.seeItemIsHighlighted("United Arab Emirates")
  })

  test("no highlighted item, arrow up", async ({ page, controls }) => {
    await controls.bool("loopFocus", true)
    await tabToContent(page)
    await I.seeItemIsHighlighted("Andorra")
    await I.pressKey("ArrowUp")
    await I.seeItemIsHighlighted("Zimbabwe")
  })

  test("typeahead: lowercase a should move the highlight to matching item", async ({ page }) => {
    await tabToContent(page)
    await I.seeItemIsHighlighted("Andorra")

    await I.type("a")
    await I.seeItemIsHighlighted("Afghanistan")
  })

  test("typeahead: Space selects the item found by typing once the search has ended", async ({ page, ui }) => {
    await tabToContent(page)
    await I.type("u")
    await I.seeItemIsHighlighted("United Arab Emirates")

    await ui.wait(500)
    await I.pressKey("Space")
    await I.seeItemIsSelected("United Arab Emirates")
  })

  test("typeahead: Space typed during a search doesn't select the item", async ({ page, ui }) => {
    await tabToContent(page)
    await I.type("q")
    await I.seeItemIsHighlighted("Qatar")

    // Come back to the item with the arrow keys, so typing its name doesn't move the highlight
    await ui.wait(500)
    await I.pressKey("ArrowUp")
    await I.pressKey("ArrowDown")
    await I.seeItemIsHighlighted("Qatar")

    await I.type("qa ")
    await ui.wait(200)
    await I.dontSeeItemIsSelected("Qatar")
  })

  test("Space selects the highlighted item without scrolling the list", async ({ page, ui }) => {
    await tabToContent(page)
    await I.seeItemIsHighlighted("Andorra")
    await ui.watchScroll()

    await I.pressKey("Space")
    await I.seeItemIsSelected("Andorra")
    await ui.dontSeeScroll()
  })

  test("should scroll selected option into view", async ({ page }) => {
    await tabToContent(page)
    await I.pressKey("End")
    await I.seeItemIsHighlighted("Zimbabwe")
    await seeItemInView(page, "Zimbabwe")
  })

  test("should keep keyboard highlight when content scrolls under a resting pointer", async ({ page }) => {
    await tabToContent(page)

    const box = await item(page, "Afghanistan").boundingBox()
    if (!box) throw new Error("Expected Afghanistan item to be visible")
    const x = Math.round(box.x + box.width / 2)
    const y = Math.round(box.y + box.height / 2)

    await page.mouse.move(x, y)
    await I.seeItemIsHighlighted("Afghanistan")

    await I.pressKey("End")
    await I.seeItemIsHighlighted("Zimbabwe")

    // WebKit emits a move at the unchanged position when content scrolls under a resting cursor
    await page.mouse.move(x, y)
    await I.seeItemIsHighlighted("Zimbabwe")

    await I.hoverItem("Zambia")
    await I.seeItemIsHighlighted("Zambia")
  })

  test("[range] shift+click anchors on the last clicked item, not the hovered one", async ({ page, controls }) => {
    await controls.select("selectionMode", "multiple")
    await I.clickItem("Andorra")

    // moving the pointer to the target necessarily hovers the items in between
    await I.hoverItem("United Arab Emirates")
    await I.hoverItem("Afghanistan")
    await I.hoverItem("Antigua and Barbuda")

    await clickItemHolding(page, "Shift", "Antigua and Barbuda")
    await I.seeValue(["AD", "AE", "AF", "AG"])
  })

  test("[range] successive shift+clicks extend from the original anchor", async ({ page, controls }) => {
    await controls.select("selectionMode", "extended")
    await I.clickItem("Andorra")

    await clickItemHolding(page, "Shift", "Anguilla")
    await I.seeValue(["AD", "AE", "AF", "AG", "AI"])

    await clickItemHolding(page, "Shift", "Afghanistan")
    await I.seeValue(["AD", "AE", "AF"])
  })

  test("[range] hovering between two shift+clicks does not move the anchor", async ({ page, controls }) => {
    await controls.select("selectionMode", "extended")
    await I.clickItem("Andorra")
    await clickItemHolding(page, "Shift", "Anguilla")

    await I.hoverItem("Armenia")

    await clickItemHolding(page, "Shift", "Afghanistan")
    await I.seeValue(["AD", "AE", "AF"])
  })

  test("[range] meta+click moves the anchor for the next range", async ({ page, controls }) => {
    await controls.select("selectionMode", "extended")
    await I.clickItem("Andorra")
    await clickItemHolding(page, "ControlOrMeta", "Antigua and Barbuda")

    await clickItemHolding(page, "Shift", "Albania")
    await I.seeValue(["AD", "AG", "AI", "AL"])
  })

  test("[range] shift+arrow can reverse direction", async ({ controls }) => {
    await controls.select("selectionMode", "extended")
    await I.clickItem("Andorra")

    await I.pressKey("Shift+ArrowDown", 2)
    await I.seeValue(["AD", "AE", "AF"])

    await I.pressKey("Shift+ArrowUp")
    await I.seeValue(["AD", "AE"])

    await I.pressKey("Shift+ArrowUp")
    await I.seeValue(["AD"])
  })

  test("[range] plain arrow re-anchors without dropping the selection", async ({ controls }) => {
    await controls.select("selectionMode", "extended")
    await I.clickItem("Andorra")

    await I.pressKey("ArrowDown")
    await I.pressKey("Shift+ArrowDown")

    await I.seeValue(["AD", "AE", "AF"])
  })

  test("[range] select all then shift+click extends from the last clicked item", async ({ page, controls }) => {
    await controls.select("selectionMode", "extended")
    await I.clickItem("Andorra")

    await I.pressKey("ControlOrMeta+a")
    await clickItemHolding(page, "Shift", "Antigua and Barbuda")

    await I.seeValue(["AD", "AE", "AF", "AG"])
  })

  test("[range] clearing the selection keeps the anchor", async ({ page, controls }) => {
    await controls.select("selectionMode", "extended")
    await I.clickItem("Andorra")

    await I.pressKey("Escape")
    await I.seeValue([])

    await clickItemHolding(page, "Shift", "Antigua and Barbuda")
    await I.seeValue(["AD", "AE", "AF", "AG"])
  })

  test("[range] typeahead moves the highlight without moving the anchor", async ({ page, controls }) => {
    await controls.select("selectionMode", "extended")
    await I.clickItem("Andorra")

    await I.type("united")
    await I.seeItemIsHighlighted("United Arab Emirates")

    // the range still starts at the clicked item, not the item typeahead jumped to
    await clickItemHolding(page, "Shift", "Afghanistan")
    await I.seeValue(["AD", "AE", "AF"])
  })
})
