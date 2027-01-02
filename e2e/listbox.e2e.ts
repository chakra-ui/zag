import { expect, test } from "./_test"
import { ListboxModel } from "./models/listbox.model"

let I: ListboxModel

test.describe("listbox / grid", () => {
  test.beforeEach(async ({ page }) => {
    I = new ListboxModel(page)
    await I.goto("/listbox/grid")
    await I.clickControls()
  })

  test("[loopFocus] ArrowUp on the first row moves to the last row", async () => {
    await I.controls.bool("loopFocus", true)
    await I.tabToContent()
    await I.seeItemIsHighlighted("Andorra")
    await I.pressKey("ArrowUp")
    await I.seeItemIsHighlighted("South Africa")
  })

  test("[loopFocus] ArrowDown on the last row moves to the first row", async () => {
    await I.controls.bool("loopFocus", true)
    await I.tabToContent()
    await I.pressKey("ArrowRight")
    await I.pressKey("ArrowUp")
    await I.seeItemIsHighlighted("Zambia")
    await I.pressKey("ArrowDown")
    await I.seeItemIsHighlighted("United Arab Emirates")
  })

  test("without loopFocus, ArrowUp on the first row stays put", async () => {
    await I.tabToContent()
    await I.seeItemIsHighlighted("Andorra")
    await I.pressKey("ArrowUp")
    await I.seeItemIsHighlighted("Andorra")
  })
})

test.describe("listbox", () => {
  test.beforeEach(async ({ page }) => {
    I = new ListboxModel(page)
    await I.goto()
  })

  test("should have no accessibility violation", async () => {
    await I.checkAccessibility()
  })

  test("no highlighted item, arrow down", async () => {
    await I.tabToContent()
    await I.seeItemIsHighlighted("Andorra")
    await I.pressKey("ArrowDown")
    await I.seeItemIsHighlighted("United Arab Emirates")
  })

  test("no highlighted item, arrow up", async () => {
    await I.controls.bool("loopFocus", true)
    await I.tabToContent()
    await I.seeItemIsHighlighted("Andorra")
    await I.pressKey("ArrowUp")
    await I.seeItemIsHighlighted("Zimbabwe")
  })

  test("[rtl] grid arrow keys should be mirrored", async () => {
    await I.goto("/listbox/grid")
    await I.clickControls()
    await I.controls.select("dir", "rtl")
    await I.tabToContent()
    await I.seeItemIsHighlighted("Andorra")
    await I.pressKey("ArrowLeft")
    await I.seeItemIsHighlighted("United Arab Emirates")
    await I.pressKey("ArrowRight")
    await I.seeItemIsHighlighted("Andorra")
  })

  test("typeahead: lowercase a should move the highlight to matching item", async () => {
    await I.tabToContent()
    await I.seeItemIsHighlighted("Andorra")

    await I.type("a")
    await I.seeItemIsHighlighted("Afghanistan")
  })

  test("typeahead: Space selects the item found by typing once the search has ended", async () => {
    await I.tabToContent()
    await I.type("u")
    await I.seeItemIsHighlighted("United Arab Emirates")

    await I.wait(500)
    await I.pressKey("Space")
    await I.seeItemIsSelected("United Arab Emirates")
  })

  test("typeahead: Space typed during a search doesn't select the item", async () => {
    await I.tabToContent()
    await I.type("q")
    await I.seeItemIsHighlighted("Qatar")

    // Come back to the item with the arrow keys, so typing its name doesn't move the highlight
    await I.wait(500)
    await I.pressKey("ArrowUp")
    await I.pressKey("ArrowDown")
    await I.seeItemIsHighlighted("Qatar")

    await I.type("qa ")
    await I.wait(200)
    await I.seeSelectedValues([])
  })

  test("Space selects the highlighted item without scrolling the list", async () => {
    await I.tabToContent()
    await I.seeItemIsHighlighted("Andorra")
    await I.watchScroll()

    await I.pressKey("Space")
    await I.seeItemIsSelected("Andorra")
    await I.dontSeeScroll()
  })

  test("should scroll selected option into view", async () => {
    await I.tabToContent()
    await I.pressKey("End")
    await I.seeItemIsHighlighted("Zimbabwe")
    await I.seeItemInViewport("Zimbabwe")
  })

  test("should keep keyboard highlight when content scrolls under a resting pointer", async ({ page }) => {
    await I.tabToContent()

    const box = await I.getItem("Afghanistan").boundingBox()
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

  test("[range] shift+click anchors on the last clicked item, not the hovered one", async () => {
    await I.controls.select("selectionMode", "multiple")
    await I.clickItem({ value: "AD" })

    // moving the pointer to the target necessarily hovers the items in between
    await I.hoverItem({ value: "AE" })
    await I.hoverItem({ value: "AF" })
    await I.hoverItem({ value: "AG" })

    await I.clickItem({ value: "AG" }, { modifiers: ["Shift"] })
    await I.seeSelectedValues(["AD", "AE", "AF", "AG"])
  })

  test("[range] successive shift+clicks extend from the original anchor", async () => {
    await I.controls.select("selectionMode", "extended")
    await I.clickItem({ value: "AD" })

    await I.clickItem({ value: "AI" }, { modifiers: ["Shift"] })
    await I.seeSelectedValues(["AD", "AE", "AF", "AG", "AI"])

    await I.clickItem({ value: "AF" }, { modifiers: ["Shift"] })
    await I.seeSelectedValues(["AD", "AE", "AF"])
  })

  test("[range] hovering between two shift+clicks does not move the anchor", async () => {
    await I.controls.select("selectionMode", "extended")
    await I.clickItem({ value: "AD" })
    await I.clickItem({ value: "AI" }, { modifiers: ["Shift"] })

    await I.hoverItem({ value: "AM" })

    await I.clickItem({ value: "AF" }, { modifiers: ["Shift"] })
    await I.seeSelectedValues(["AD", "AE", "AF"])
  })

  test("[range] meta+click moves the anchor for the next range", async () => {
    await I.controls.select("selectionMode", "extended")
    await I.clickItem({ value: "AD" })
    await I.clickItem({ value: "AG" }, { modifiers: ["ControlOrMeta"] })

    await I.clickItem({ value: "AL" }, { modifiers: ["Shift"] })
    await I.seeSelectedValues(["AD", "AG", "AI", "AL"])
  })

  test("[range] shift+arrow can reverse direction", async () => {
    await I.controls.select("selectionMode", "extended")
    await I.clickItem({ value: "AD" })

    await I.pressKey("Shift+ArrowDown", 2)
    await I.seeSelectedValues(["AD", "AE", "AF"])

    await I.pressKey("Shift+ArrowUp")
    await I.seeSelectedValues(["AD", "AE"])

    await I.pressKey("Shift+ArrowUp")
    await I.seeSelectedValues(["AD"])
  })

  test("[range] plain arrow re-anchors without dropping the selection", async () => {
    await I.controls.select("selectionMode", "extended")
    await I.clickItem({ value: "AD" })

    await I.pressKey("ArrowDown")
    await I.pressKey("Shift+ArrowDown")

    await I.seeSelectedValues(["AD", "AE", "AF"])
  })

  test("[range] select all then shift+click extends from the last clicked item", async () => {
    await I.controls.select("selectionMode", "extended")
    await I.clickItem({ value: "AD" })

    await I.pressKey("ControlOrMeta+a")
    await I.clickItem({ value: "AG" }, { modifiers: ["Shift"] })

    await I.seeSelectedValues(["AD", "AE", "AF", "AG"])
  })

  test("[range] clearing the selection keeps the anchor", async () => {
    await I.controls.select("selectionMode", "extended")
    await I.clickItem({ value: "AD" })

    await I.pressKey("Escape")
    await I.seeSelectedValues([])

    await I.clickItem({ value: "AG" }, { modifiers: ["Shift"] })
    await I.seeSelectedValues(["AD", "AE", "AF", "AG"])
  })

  test("[range] typeahead moves the highlight without moving the anchor", async () => {
    await I.controls.select("selectionMode", "extended")
    await I.clickItem({ value: "AD" })

    await I.type("united")
    await I.seeItemIsHighlighted("United Arab Emirates")

    // the range still starts at the clicked item, not the item typeahead jumped to
    await I.clickItem({ value: "AF" }, { modifiers: ["Shift"] })
    await I.seeSelectedValues(["AD", "AE", "AF"])
  })

  test("[composition] controlled-ignore should keep selectedItems aligned with controlled value", async ({ page }) => {
    await I.goto("/listbox/controlled-ignore")
    await I.clickItem("Vue")

    const selectedItems = page.getByTestId("selected-items")
    await expect(selectedItems).toContainText("React")
    await expect(selectedItems).not.toContainText("Vue")
  })

  test("[composition] external value change should keep item selection in sync", async ({ page }) => {
    await I.goto("/listbox/external-value-change")
    await page.getByTestId("filter-vue-button").click()
    await page.getByTestId("set-solid-button").click()

    await expect(page.getByTestId("selected-items")).toContainText("Solid")
    await expect(page.locator("[data-part=item]", { hasText: "Solid" })).toHaveAttribute("data-state", "checked")
  })
})

// Grouped order: Fruit (Apple, Apricot, Banana, Cherry), Vegetable (Avocado, Asparagus, Broccoli, Carrot, Celery*)
test.describe("listbox / grouped", () => {
  test.beforeEach(async ({ page }) => {
    I = new ListboxModel(page)
    await I.goto("/listbox/grouped")
  })

  test("should have no accessibility violation", async () => {
    await I.checkAccessibility()
  })

  test("should navigate in grouped order", async () => {
    await I.tabToContent()
    await I.seeItemIsHighlighted("Apple")

    for (const item of ["Apricot", "Banana", "Cherry", "Avocado"]) {
      await I.pressKey("ArrowDown")
      await I.seeItemIsHighlighted(item)
    }

    await I.pressKey("End")
    await I.seeItemIsHighlighted("Carrot")
  })

  test("should cycle typeahead matches in grouped order", async () => {
    await I.tabToContent()
    await I.seeItemIsHighlighted("Apple")
    for (const item of ["Apricot", "Avocado", "Asparagus", "Apple"]) {
      await I.type("a")
      await I.seeItemIsHighlighted(item)
    }
  })

  // Rows: [Apple, Apricot] [Banana, Cherry] [Avocado, Asparagus] [Broccoli, Carrot] [Celery*]
  test("[grid] should navigate rows in grouped order", async () => {
    await I.goto("/listbox/grouped-grid")
    await I.tabToContent()
    await I.seeItemIsHighlighted("Apple")

    const steps: Array<[string, string]> = [
      ["ArrowRight", "Apricot"],
      ["ArrowDown", "Cherry"],
      ["ArrowDown", "Asparagus"],
      ["ArrowLeft", "Avocado"],
      ["ArrowDown", "Broccoli"],
      ["ArrowUp", "Avocado"],
    ]
    for (const [key, item] of steps) {
      await I.pressKey(key)
      await I.seeItemIsHighlighted(item)
    }
  })
})

test.describe("listbox / disabled item", () => {
  test.beforeEach(async ({ page }) => {
    I = new ListboxModel(page)
    await I.goto("/listbox/disabled-item")
  })

  test("Enter keeps the highlighted item selected once it's disabled", async () => {
    await I.tabToContent()
    await I.pressKey("End")
    await I.seeItemIsHighlighted("Grape")
    await I.seeItemIsDisabled("Grape")

    await I.pressKey("Enter")
    await I.seeSelectedValues(["banana", "cherry", "grape"])
  })

  test("Space keeps the highlighted item selected once it's disabled", async () => {
    await I.tabToContent()
    await I.pressKey("End")
    await I.seeItemIsHighlighted("Grape")
    await I.seeItemIsDisabled("Grape")

    await I.pressKey("Space")
    await I.seeSelectedValues(["banana", "cherry", "grape"])
  })
})

test.describe("listbox / scroll panel", () => {
  test.beforeEach(async ({ page }) => {
    I = new ListboxModel(page)
    await I.goto("/listbox/scroll-panel")
  })

  test("the first click selects an item without scrolling the panel", async () => {
    await I.watchScroll()
    await I.clickItem({ value: "3" })
    await I.seeSelectedValues(["3"])
    await I.dontSeeScroll()
  })
})
