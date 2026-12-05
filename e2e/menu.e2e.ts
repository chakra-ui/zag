import { expect, test } from "./_test"
import { MenuModel } from "./models/menu.model"

let I: MenuModel

test.describe("menu", () => {
  test.beforeEach(async ({ page }) => {
    I = new MenuModel(page)
    await I.goto()
  })

  test("should have no accessibility violation", async () => {
    await I.checkAccessibility()
  })

  test("a disabled trigger ignores keyboard activation", async () => {
    await I.disableTrigger()
    await I.focusTrigger()
    await I.pressKey("Enter")
    await I.seeTriggerIsCollapsed()
    await I.pressKey("Space")
    await I.seeTriggerIsCollapsed()
    await I.pressKey("ArrowDown")
    await I.seeTriggerIsCollapsed()
    await I.pressKey("ArrowUp")
    await I.seeTriggerIsCollapsed()
  })

  test("closing with a second trigger click shows no focus ring", async () => {
    await I.clickTrigger()
    await I.seeDropdownIsFocused()
    await I.clickTrigger()
    await I.seeTriggerIsCollapsed()
    await I.seeTriggerIsFocused()
    await I.seeTriggerFocusRing(false)
  })

  test("closing with Escape after opening with the keyboard shows the focus ring", async () => {
    await I.focusTrigger()
    await I.pressKey("Enter")
    await I.seeDropdownIsFocused()
    await I.pressKey("Escape")
    await I.seeTriggerIsFocused()
    await I.seeTriggerFocusRing()
  })

  test("on arrow up and down, change highlighted item", async () => {
    await I.clickTrigger()
    await I.seeDropdownIsFocused()
    await I.pressKey("ArrowDown", 2)
    await I.seeItemIsHighlighted("Duplicate")
    await I.pressKey("ArrowUp")
    await I.seeItemIsHighlighted("Edit")
  })

  test("on typeahead, highlight matching item", async () => {
    await I.clickTrigger()
    await I.seeDropdownIsFocused()
    await I.type("E")
    await I.seeItemIsHighlighted("Edit")
    await I.type("E")
    await I.seeItemIsHighlighted("Export")
  })

  test("when closeOnSelect=false, stay open on selection", async () => {
    await I.controls.bool("closeOnSelect", false)
    await I.clickTrigger()
    await I.pressKey("ArrowDown")
    await I.pressKey("Enter")
    await I.seeDropdown()
  })

  test("hover out, clear highlighted item", async () => {
    await I.clickViz()
    await I.clickTrigger()
    await I.hoverItem("Delete")
    await I.hoverOut()
    await I.dontSeeHighlightedItem()
  })

  test("with keyboard, can select item", async () => {
    await I.clickTrigger()
    await I.seeDropdown()
    await I.seeDropdownIsFocused()
    await I.pressKey("ArrowDown")
    await I.pressKey("Enter")
    await I.dontSeeDropdown()
  })

  test("on click outside, close menu", async () => {
    await I.clickTrigger()
    await I.seeDropdownIsFocused()
    await I.clickOutside()
    await I.dontSeeDropdown()
  })

  test("click trigger to toggle menu", async () => {
    // click to open
    await I.clickTrigger()
    await I.seeDropdown()
    // click again to close
    await I.clickTrigger()
    await I.dontSeeDropdown()
    // click again to open
    await I.clickTrigger()
    await I.seeDropdown()
  })
})

test.describe("menu / tab", () => {
  test.beforeEach(async ({ page }) => {
    I = new MenuModel(page)
    await I.goto()
  })

  test("tab closes the menu and moves to the element after the trigger", async () => {
    await I.clickTrigger()
    await I.seeDropdownIsFocused()
    await I.pressKey("Tab")

    await I.dontSeeDropdown()
    await I.seeFocusAfterTrigger()
  })

  test("shift+tab closes the menu and moves to the element before the trigger", async () => {
    await I.clickTrigger()
    await I.seeDropdownIsFocused()
    await I.pressKey("Shift+Tab")

    await I.dontSeeDropdown()
    await I.seeFocusBeforeTrigger()
  })
})

test.describe("menu / overflow", () => {
  test.beforeEach(async ({ page }) => {
    I = new MenuModel(page)
    await I.goto("/menu/overflow")
  })

  test("on typeahead, keep highlight when scroll moves content under the cursor", async () => {
    await I.clickTrigger()
    await I.hoverItem("Item 5")
    await I.seeItemIsHighlighted("Item 5")
    await I.type("Z")
    await I.seeItemIsHighlighted("Zebra")
    await I.seeItemInViewport("Zebra")
  })

  test("on end key, keep highlight when scroll moves content under the cursor", async () => {
    await I.clickTrigger()
    await I.hoverItem("Item 5")
    await I.pressKey("End")
    await I.seeItemIsHighlighted("Item 39")
    await I.seeItemInViewport("Item 39")
  })

  test("after keyboard scroll, hover still moves the highlight", async () => {
    await I.clickTrigger()
    await I.hoverItem("Item 5")
    await I.type("Z")
    await I.seeItemIsHighlighted("Zebra")
    await I.hoverItem("Item 23")
    await I.seeItemIsHighlighted("Item 23")
  })
})

test.describe("menu / links", () => {
  test("modifier + Enter opens the highlighted link in a new tab", async ({ page, context }) => {
    I = new MenuModel(page)
    await I.goto("/menu/links")
    await I.clickTrigger()
    await I.seeDropdownIsFocused()
    await I.pressKey("End")
    await I.seeItemIsHighlighted("Basic menu")

    const [newPage] = await Promise.all([context.waitForEvent("page"), page.keyboard.press("ControlOrMeta+Enter")])

    await expect(newPage).toHaveURL(/\/menu\/basic$/)
    await expect(page).toHaveURL(/\/menu\/links$/)
  })

  test("on enter, select link item, close menu and navigate once", async ({ page }) => {
    I = new MenuModel(page)
    await I.goto("/menu/links")

    // count link navigations (ignores the router's own history.replaceState)
    await page.evaluate(() => {
      const win = window as any
      win.__linkNavigations = 0
      win.navigation.addEventListener("navigate", (event: any) => {
        if (event.sourceElement) win.__linkNavigations++
      })
    })

    await I.clickTrigger()
    await I.seeDropdownIsFocused()
    await I.pressKey("End")
    await I.pressKey("ArrowUp")
    await I.seeItemIsHighlighted("Section")
    await I.pressKey("Enter")

    await I.dontSeeDropdown()
    await expect(page.getByTestId("selected")).toHaveText("section")
    await expect(page).toHaveURL(/#section$/)
    expect(await page.evaluate(() => (window as any).__linkNavigations)).toBe(1)
  })
})

test.describe("menu / hover intent", () => {
  test.beforeEach(async ({ page }) => {
    I = new MenuModel(page)
    await I.goto("/menu/hover-intent")
  })

  test("opens and closes by hover without taking focus", async () => {
    await I.searchInput.focus()

    await I.hoverTrigger()
    await I.seeDropdown()
    await I.seeSearchIsFocused()

    await I.hoverOut()
    await I.dontSeeDropdown()
    await I.seeSearchIsFocused()
  })

  test("still moves focus when opened from the keyboard", async () => {
    await I.focusTrigger()
    await I.pressKey("Enter")
    await I.seeDropdownIsFocused()
  })
})
