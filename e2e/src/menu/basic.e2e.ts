import { MenuModel } from "@zag-js/testing/playwright"
import { ScrollLockModel } from "../../models/scroll-lock.model"
import { expect, test, type Page } from "../../_test"
import {
  addOutsideButton,
  dropFocusedElement,
  getFocusPosition,
  hideElement,
  pressOutsideButton,
  seeOutsideClicks,
} from "../../_utils"

const trigger = (page: Page) => page.locator("[data-menu-trigger]").first()
const searchInput = (page: Page) => page.getByLabel("Search")

/** Sets `data-disabled` on the trigger, as a disabled trigger renders */
const disableTrigger = (page: Page) => trigger(page).evaluate((el) => el.setAttribute("data-disabled", ""))

const hoverOut = (page: Page) => page.mouse.move(0, 0)

async function seeTriggerFocusRing(page: Page, visible: boolean) {
  await expect.poll(() => trigger(page).evaluate((el) => el.matches(":focus-visible"))).toBe(visible)
}

/** Where focus is relative to the trigger in document order, ignoring the menu itself */
async function seeFocusPosition(page: Page, position: "before" | "after") {
  await expect.poll(() => getFocusPosition(trigger(page), { skip: "[data-menu-positioner]" })).toBe(position)
}

let I: MenuModel

test.describe("menu", () => {
  test.beforeEach(async ({ page }) => {
    I = new MenuModel({ page })
    await page.goto("/menu/basic")
  })

  test("should have no accessibility violation", async () => {
    await I.checkAccessibility()
  })

  test("a disabled trigger ignores keyboard activation", async ({ page }) => {
    // Focus first: Svelte drops attributes it didn't set when it renders
    await I.focusTrigger()
    await I.seeTriggerIsFocused()
    await disableTrigger(page)
    await I.pressKey("Enter")
    await I.dontSeeTriggerIsExpanded()
    await I.pressKey("Space")
    await I.dontSeeTriggerIsExpanded()
    await I.pressKey("ArrowDown")
    await I.dontSeeTriggerIsExpanded()
    await I.pressKey("ArrowUp")
    await I.dontSeeTriggerIsExpanded()
  })

  test("closing with a second trigger click shows no focus ring", async ({ page }) => {
    await I.clickTrigger()
    await I.seeContentIsFocused()
    await I.clickTrigger()
    await I.dontSeeTriggerIsExpanded()
    await I.seeTriggerIsFocused()
    await seeTriggerFocusRing(page, false)
  })

  test("closing with Escape after opening with the keyboard shows the focus ring", async ({ page }) => {
    await I.focusTrigger()
    await I.pressKey("Enter")
    await I.seeContentIsFocused()
    await I.pressKey("Escape")
    await I.seeTriggerIsFocused()
    await seeTriggerFocusRing(page, true)
  })

  test("on arrow up and down, change highlighted item", async () => {
    await I.clickTrigger()
    await I.seeContentIsFocused()
    await I.pressKey("ArrowDown", 2)
    await I.seeItemIsHighlighted("Duplicate")
    await I.pressKey("ArrowUp")
    await I.seeItemIsHighlighted("Edit")
  })

  test("on typeahead, highlight matching item", async () => {
    await I.clickTrigger()
    await I.seeContentIsFocused()
    await I.type("E")
    await I.seeItemIsHighlighted("Edit")
    await I.type("E")
    await I.seeItemIsHighlighted("Export")
  })

  test("on typeahead, Space selects the matching item once the search has ended", async ({ ui }) => {
    await I.clickTrigger()
    await I.seeContentIsFocused()
    await I.type("D")
    await I.seeItemIsHighlighted("Duplicate")

    await ui.wait(500)
    await I.pressKey("Space")
    await I.dontSeeContent()
  })

  test("on arrow keys, skip an item the page hides", async ({ page }) => {
    await I.clickTrigger()
    await hideElement(page.getByRole("menuitem", { name: "Duplicate" }))
    await I.pressKey("ArrowDown", 2)
    await I.seeItemIsHighlighted("Delete")
  })

  test("on typeahead, skip an item the page hides", async ({ page }) => {
    await I.clickTrigger()
    await hideElement(page.getByRole("menuitem", { name: "Export..." }))
    await I.type("E")
    await I.seeItemIsHighlighted("Edit")
    await I.type("E")
    await I.seeItemIsHighlighted("Edit")
  })

  test("when closeOnSelect=false, stay open on selection", async ({ controls }) => {
    await controls.bool("closeOnSelect", false)
    await I.clickTrigger()
    await I.pressKey("ArrowDown")
    await I.pressKey("Enter")
    await I.seeContent()
  })

  test("hover out, clear highlighted item", async ({ page, ui }) => {
    await ui.clickViz()
    await I.clickTrigger()
    await I.hoverItem("Delete")
    await hoverOut(page)
    await I.dontSeeHighlightedItem()
  })

  test("with keyboard, can select item", async () => {
    await I.clickTrigger()
    await I.seeContent()
    await I.seeContentIsFocused()
    await I.pressKey("ArrowDown")
    await I.pressKey("Enter")
    await I.dontSeeContent()
  })

  test("on click outside, close menu", async () => {
    await I.clickTrigger()
    await I.seeContentIsFocused()
    await I.clickOutside()
    await I.dontSeeContent()
  })

  test("click trigger to toggle menu", async () => {
    // click to open
    await I.clickTrigger()
    await I.seeContent()
    // click again to close
    await I.clickTrigger()
    await I.dontSeeContent()
    // click again to open
    await I.clickTrigger()
    await I.seeContent()
  })
})

test.describe("menu / tab", () => {
  test.beforeEach(async ({ page }) => {
    I = new MenuModel({ page })
    await page.goto("/menu/basic")
  })

  test("tab closes the menu and moves to the element after the trigger", async ({ page }) => {
    await I.clickTrigger()
    await I.seeContentIsFocused()
    await I.pressKey("Tab")

    await I.dontSeeContent()
    await seeFocusPosition(page, "after")
  })

  test("shift+tab closes the menu and moves to the element before the trigger", async ({ page }) => {
    await I.clickTrigger()
    await I.seeContentIsFocused()
    await I.pressKey("Shift+Tab")

    await I.dontSeeContent()
    await seeFocusPosition(page, "before")
  })
})

test.describe("menu / modal", () => {
  test.beforeEach(async ({ page }) => {
    I = new MenuModel({ page })
    await page.goto("/menu/basic")
    await addOutsideButton(page)
  })

  test("non-modal: a press outside closes the menu and reaches the page", async ({ page }) => {
    const lock = new ScrollLockModel({ page })

    await I.clickTrigger()
    await I.seeContent()
    await lock.dontSeeIsLocked()

    await pressOutsideButton(page)
    await I.dontSeeContent()
    await seeOutsideClicks(page, 1)
  })

  test("modal: locks scroll while open", async ({ page, controls }) => {
    const lock = new ScrollLockModel({ page })
    await controls.bool("modal", true)

    await I.clickTrigger()
    await I.seeContent()
    await lock.seeIsLocked()

    await I.pressKey("Escape")
    await I.dontSeeContent()
    await lock.dontSeeIsLocked()
  })

  test("modal: a press outside only closes the menu", async ({ page, controls }) => {
    await controls.bool("modal", true)

    await I.clickTrigger()
    await I.seeContent()

    await pressOutsideButton(page)
    await I.dontSeeContent()
    await seeOutsideClicks(page, 0)
    await I.seeTriggerIsFocused()
  })

  test("modal: the menu stays usable", async ({ controls }) => {
    await controls.bool("modal", true)

    await I.clickTrigger()
    await I.clickItem("Duplicate")
    await I.dontSeeContent()
  })

  test("modal: the page is usable again after the menu closes", async ({ page, controls }) => {
    await controls.bool("modal", true)

    await I.clickTrigger()
    await I.pressKey("Escape")
    await I.dontSeeContent()

    await pressOutsideButton(page)
    await seeOutsideClicks(page, 1)
  })
})

test.describe("menu / overflow", () => {
  test.beforeEach(async ({ page }) => {
    I = new MenuModel({ page })
    await page.goto("/menu/overflow")
  })

  test("on typeahead, keep highlight when scroll moves content under the cursor", async () => {
    await I.clickTrigger()
    await I.hoverItem("Item 5")
    await I.seeItemIsHighlighted("Item 5")
    await I.type("Z")
    await I.seeItemIsHighlighted("Zebra")
    await I.seeItemIsInView("Zebra")
  })

  test("on end key, keep highlight when scroll moves content under the cursor", async () => {
    await I.clickTrigger()
    await I.hoverItem("Item 5")
    await I.pressKey("End")
    await I.seeItemIsHighlighted("Item 39")
    await I.seeItemIsInView("Item 39")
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
    I = new MenuModel({ page })
    await page.goto("/menu/links")
    await I.clickTrigger()
    await I.seeContentIsFocused()
    await I.pressKey("End")
    await I.seeItemIsHighlighted("Basic menu")

    const [newPage] = await Promise.all([context.waitForEvent("page"), page.keyboard.press("ControlOrMeta+Enter")])

    await expect(newPage).toHaveURL(/\/menu\/basic$/)
    await expect(page).toHaveURL(/\/menu\/links$/)
  })

  test("on enter, select link item, close menu and navigate once", async ({ page }) => {
    I = new MenuModel({ page })
    await page.goto("/menu/links")

    // count link navigations (ignores the router's own history.replaceState)
    await page.evaluate(() => {
      const win = window as any
      win.__linkNavigations = 0
      win.navigation.addEventListener("navigate", (event: any) => {
        if (event.sourceElement) win.__linkNavigations++
      })
    })

    await I.clickTrigger()
    await I.seeContentIsFocused()
    await I.pressKey("End")
    await I.pressKey("ArrowUp")
    await I.seeItemIsHighlighted("Section")
    await I.pressKey("Enter")

    await I.dontSeeContent()
    await expect(page.getByTestId("selected")).toHaveText("section")
    await expect(page).toHaveURL(/#section$/)
    expect(await page.evaluate(() => (window as any).__linkNavigations)).toBe(1)
  })
})

test.describe("menu / hover intent", () => {
  test.beforeEach(async ({ page }) => {
    I = new MenuModel({ page })
    await page.goto("/menu/hover-intent")
  })

  test("opens and closes by hover without taking focus", async ({ page }) => {
    await searchInput(page).focus()

    await I.hoverTrigger()
    await I.seeContent()
    await expect(searchInput(page)).toBeFocused()

    await hoverOut(page)
    await I.dontSeeContent()
    await expect(searchInput(page)).toBeFocused()
  })

  test("still moves focus when opened from the keyboard", async () => {
    await I.focusTrigger()
    await I.pressKey("Enter")
    await I.seeContentIsFocused()
  })
})

test.describe("menu / real focus", () => {
  test.beforeEach(async ({ page, controls }) => {
    I = new MenuModel({ page })
    await page.goto("/menu/basic")
    await controls.bool("virtualFocus", false)
  })

  test("arrow keys move focus through the items", async () => {
    await I.focusTrigger()
    await I.pressKey("ArrowDown")
    await I.seeItemIsFocused("Edit")
    await I.pressKey("ArrowDown")
    await I.seeItemIsFocused("Duplicate")
    await I.pressKey("End")
    await I.seeItemIsFocused("Export...")
    await I.pressKey("Escape")
    await I.seeTriggerIsFocused()
  })

  test("focus follows the pointer and returns to the menu when it leaves", async ({ page }) => {
    await I.focusTrigger()
    await I.pressKey("ArrowDown")
    await I.hoverItem("Delete")
    await I.seeItemIsFocused("Delete")
    await hoverOut(page)
    await I.dontSeeHighlightedItem()
    await I.seeContentIsFocused()
  })

  test("ArrowUp on the trigger opens onto the last item", async () => {
    await I.focusTrigger()
    await I.pressKey("ArrowUp")
    await I.seeItemIsFocused("Export...")
  })

  test("removing the focused item keeps focus in the menu", async ({ page }) => {
    await I.focusTrigger()
    await I.pressKey("ArrowDown")
    await I.seeItemIsFocused("Edit")
    await dropFocusedElement(page, "remove")
    await I.seeContent()
    await I.seeContentIsFocused()
    await I.pressKey("ArrowDown")
    await I.seeItemIsFocused("Duplicate")
  })

  test("hiding the focused item keeps focus in the menu", async ({ page }) => {
    await I.focusTrigger()
    await I.pressKey("ArrowDown")
    await I.seeItemIsFocused("Edit")
    await dropFocusedElement(page, "hide")
    await I.seeContent()
    await I.seeContentIsFocused()
  })

  test("making the focused item inert keeps focus in the menu", async ({ page }) => {
    await I.focusTrigger()
    await I.pressKey("ArrowDown")
    await I.seeItemIsFocused("Edit")
    await dropFocusedElement(page, "inert")
    await I.seeContent()
    await I.seeContentIsFocused()
  })

  test("Tab leaves the menu instead of moving between items", async () => {
    await I.focusTrigger()
    await I.pressKey("ArrowDown")
    await I.pressKey("Tab")
    await I.dontSeeContent()
  })
})
