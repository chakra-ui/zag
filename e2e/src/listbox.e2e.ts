import { ListboxModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../_test"
import { isInViewport } from "../_utils"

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

  test("[rtl] grid arrow keys should be mirrored", async ({ page, controls, ui }) => {
    await page.goto("/listbox/grid")
    await ui.clickControls()
    await controls.select("dir", "rtl")
    await tabToContent(page)
    await I.seeItemIsHighlighted("Oleg Chursin")
    await I.pressKey("ArrowLeft")
    await I.seeItemIsHighlighted("Christopher Sardegna")
    await I.pressKey("ArrowRight")
    await I.seeItemIsHighlighted("Oleg Chursin")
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

  test("[composition] controlled-ignore should keep selectedItems aligned with controlled value", async ({ page }) => {
    await page.goto("/listbox/controlled-ignore")
    await I.clickItem("Vue")

    const selectedItems = page.getByTestId("selected-items")
    await expect(selectedItems).toContainText("React")
    await expect(selectedItems).not.toContainText("Vue")
  })

  test("[composition] external value change should keep item selection in sync", async ({ page }) => {
    await page.goto("/listbox/external-value-change")
    await page.getByTestId("filter-vue-button").click()
    await page.getByTestId("set-solid-button").click()

    await expect(page.getByTestId("selected-items")).toContainText("Solid")
    await I.seeItemIsSelected("Solid")
  })
})

test.describe("listbox / horizontal", () => {
  test.beforeEach(async ({ page }) => {
    I = new ListboxModel({ page })
    await page.goto("/listbox/horizontal")
  })

  test("exposes horizontal orientation and moves the highlight with left/right arrows", async () => {
    await I.seeListOrientation("horizontal")
    await I.focusList()
    await I.pressKey("ArrowRight")
    await I.seeItemIsHighlighted("Free parking")
    await I.pressKey("ArrowLeft")
    await I.seeItemIsHighlighted("Wi-Fi")
  })

  test("space toggles items without clearing others", async () => {
    await I.focusList()
    await I.pressKey("ArrowRight", 2)
    await I.pressKey(" ")
    await I.seeValue(["wifi", "pool", "breakfast"])
  })
})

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

test.describe("listbox / select all", () => {
  test.beforeEach(async ({ page }) => {
    I = new ListboxModel({ page })
    await page.goto("/listbox/select-all")
  })

  test("select all and clear", async ({ page }) => {
    await page.getByRole("button", { name: "Select all" }).click()
    await expect(page.getByTestId("value-text")).toHaveText("6 of 6 selected")
    await page.getByRole("button", { name: "Clear" }).click()
    await expect(page.getByTestId("value-text")).toHaveText("0 of 6 selected")
    await I.seeValue([])
  })
})

test.describe("listbox / selection follows focus", () => {
  test.beforeEach(async ({ page }) => {
    I = new ListboxModel({ page })
    await page.goto("/listbox/selection-follows-focus")
  })

  test("arrow keys select as they move", async ({ page }) => {
    await I.focusList()
    await I.pressKey("ArrowRight")
    await I.seeValue(["month"])
    await expect(page.getByTestId("preview")).toHaveText("Showing the month view")
    await I.pressKey("ArrowLeft", 2)
    await I.seeValue(["day"])
  })
})

test.describe("listbox / group", () => {
  test.beforeEach(async ({ page }) => {
    I = new ListboxModel({ page })
    await page.goto("/listbox/group")
  })

  test("arrow keys move across groups", async () => {
    await I.focusList()
    await I.seeItemIsHighlighted("London")
    await I.pressKey("ArrowUp")
    await I.seeItemIsHighlighted("São Paulo")
  })

  test("should have no accessibility violation", async () => {
    await I.checkAccessibility()
  })
})

// Grouped order: Fruit (Apple, Apricot, Banana, Cherry), Vegetable (Avocado, Asparagus, Broccoli, Carrot, Celery*)
test.describe("listbox / grouped", () => {
  test.beforeEach(async ({ page }) => {
    I = new ListboxModel({ page })
    await page.goto("/listbox/grouped")
  })

  test("should have no accessibility violation", async () => {
    await I.checkAccessibility()
  })

  test("should navigate in grouped order", async ({ page }) => {
    await tabToContent(page)
    await I.seeItemIsHighlighted("Apple")

    await I.pressKey("ArrowDown")
    await I.seeItemIsHighlighted("Apricot")
    await I.pressKey("ArrowDown")
    await I.seeItemIsHighlighted("Banana")
    await I.pressKey("ArrowDown")
    await I.seeItemIsHighlighted("Cherry")
    await I.pressKey("ArrowDown")
    await I.seeItemIsHighlighted("Avocado")

    await I.pressKey("End")
    await I.seeItemIsHighlighted("Carrot")
  })

  test("should cycle typeahead matches in grouped order", async ({ page }) => {
    await tabToContent(page)
    await I.seeItemIsHighlighted("Apple")
    await I.type("a")
    await I.seeItemIsHighlighted("Apricot")
    await I.type("a")
    await I.seeItemIsHighlighted("Avocado")
    await I.type("a")
    await I.seeItemIsHighlighted("Asparagus")
    await I.type("a")
    await I.seeItemIsHighlighted("Apple")
  })

  // Rows: [Apple, Apricot] [Banana, Cherry] [Avocado, Asparagus] [Broccoli, Carrot] [Celery*]
  test("[grid] should navigate rows in grouped order", async ({ page }) => {
    await page.goto("/listbox/grouped-grid")
    await tabToContent(page)
    await I.seeItemIsHighlighted("Apple")

    await I.pressKey("ArrowRight")
    await I.seeItemIsHighlighted("Apricot")
    await I.pressKey("ArrowDown")
    await I.seeItemIsHighlighted("Cherry")
    await I.pressKey("ArrowDown")
    await I.seeItemIsHighlighted("Asparagus")
    await I.pressKey("ArrowLeft")
    await I.seeItemIsHighlighted("Avocado")
    await I.pressKey("ArrowDown")
    await I.seeItemIsHighlighted("Broccoli")
    await I.pressKey("ArrowUp")
    await I.seeItemIsHighlighted("Avocado")
  })
})

test.describe("listbox / focus ring", () => {
  test.beforeEach(async ({ page }) => {
    I = new ListboxModel({ page })
    await page.goto("/listbox/basic")
  })

  test("clicking an item focuses the list without a focus ring", async () => {
    await I.clickItem("Afghanistan (AF)")
    await I.dontSeeListFocusRing()
  })
})

test.describe("listbox / real focus", () => {
  test.beforeEach(async ({ page, controls }) => {
    I = new ListboxModel({ page })
    await page.goto("/listbox/basic")
    await controls.bool("virtualFocus", false)
  })

  test("tabbing in focuses the first item", async ({ page }) => {
    await page.click("main.listbox", { position: { x: 300, y: 30 }, force: true })
    await page.keyboard.press("Tab")
    await I.seeItemIsFocused("Andorra")
  })

  test("Space selects the focused item without scrolling the list", async ({ page, ui }) => {
    await page.click("main.listbox", { position: { x: 300, y: 30 }, force: true })
    await page.keyboard.press("Tab")
    await I.seeItemIsFocused("Andorra")
    await ui.watchScroll()

    await I.pressKey("Space")
    await I.seeItemIsSelected("Andorra")
    await ui.dontSeeScroll()
  })

  test("arrow keys and typeahead move focus", async ({ page }) => {
    await page.click("main.listbox", { position: { x: 300, y: 30 }, force: true })
    await page.keyboard.press("Tab")
    await I.pressKey("ArrowDown")
    await I.seeItemIsFocused("United Arab Emirates")
    await I.pressKey("End")
    await I.seeItemIsFocused("Zimbabwe")
    await seeItemInView(page, "Zimbabwe")
    await I.type("af")
    await I.seeItemIsFocused("Afghanistan")
  })

  test("clicking an item focuses and selects it", async () => {
    await I.clickItem("Afghanistan (AF)")
    await I.seeItemIsFocused("Afghanistan (AF)")
    await I.seeItemIsSelected("Afghanistan (AF)")
  })

  test("tabbing out and back returns to the highlighted item", async ({ page }) => {
    await page.click("main.listbox", { position: { x: 300, y: 30 }, force: true })
    await page.keyboard.press("Tab")
    await I.pressKey("ArrowDown")
    await page.keyboard.press("Shift+Tab")
    await I.dontSeeListIsFocused()
    await page.keyboard.press("Tab")
    await I.seeItemIsFocused("United Arab Emirates")
  })
})

test.describe("listbox / sold out", () => {
  test.beforeEach(async ({ page }) => {
    I = new ListboxModel({ page })
    await page.goto("/listbox/sold-out")
  })

  test("tabbing in highlights the first selected item that isn't disabled", async ({ page }) => {
    await tabToContent(page)
    await I.seeItemIsHighlighted("Cherry")
  })

  test("Enter keeps the highlighted item selected once it's disabled", async ({ page }) => {
    await tabToContent(page)
    await I.pressKey("ArrowDown")
    await I.seeItemIsHighlighted("Grape")
    await I.seeItemIsDisabled("Grape")

    await I.pressKey("Enter")
    await I.seeItemIsSelected("Grape")
  })

  test("Space keeps the highlighted item selected once it's disabled", async ({ page }) => {
    await tabToContent(page)
    await I.pressKey("ArrowDown")
    await I.seeItemIsHighlighted("Grape")
    await I.seeItemIsDisabled("Grape")

    await I.pressKey("Space")
    await I.seeItemIsSelected("Grape")
  })

  test("arrow keys continue from the highlighted item once it's disabled", async ({ page }) => {
    await tabToContent(page)
    await I.pressKey("ArrowDown")
    await I.seeItemIsDisabled("Grape")

    await I.pressKey("ArrowDown")
    await I.seeItemIsHighlighted("Mango")
  })
})
