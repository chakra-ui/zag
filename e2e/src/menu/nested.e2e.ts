import { MenuModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"
import { clickOutside, getFocusPosition, rect, testid } from "../../_utils"

let root: MenuModel
let moreTools: MenuModel
let openNested: MenuModel

const triggerItem = (page: Page, name: string) => page.locator("[data-menu-trigger-item]", { hasText: name })

function createModels(page: Page) {
  root = new MenuModel({ page, text: "Click me" })
  moreTools = new MenuModel({ locator: triggerItem(page, "More Tools") })
  openNested = new MenuModel({ locator: triggerItem(page, "Open nested") })
}

/** Opens the root menu and arrows onto "More Tools" */
async function highlightMoreTools() {
  await root.clickTrigger()
  await root.seeContentIsFocused()
  await root.pressKey("ArrowDown")
  await root.pressKey("ArrowDown")
  await root.pressKey("ArrowDown")
  await root.pressKey("ArrowDown")
  await root.seeItemIsHighlighted("More Tools")
}

async function seeEveryMenuClosed() {
  await root.dontSeeContent()
  await moreTools.dontSeeContent()
  await openNested.dontSeeContent()
  await root.seeTriggerIsFocused()
}

test.describe("nested menu / pointer", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/menu/nested")
    createModels(page)
  })

  test("should keep trigger highlighted when moving pointer toward submenu across sibling items", async ({ page }) => {
    await root.clickTrigger()
    await root.hoverItem("More Tools")
    await moreTools.seeContent()

    // Move diagonally from the trigger toward the submenu, across "Export"
    const triggerBox = await rect(triggerItem(page, "More Tools"))
    const submenuBox = await moreTools.grabPositionerBox()
    if (!submenuBox) throw new Error("Submenu not found")
    await page.mouse.move(triggerBox.maxX - 5, triggerBox.maxY - 2, { steps: 2 })
    await page.mouse.move(submenuBox.x + 20, submenuBox.y + submenuBox.height / 2, { steps: 10 })

    await root.seeItemIsHighlighted("More Tools")
    await moreTools.seeContent()
  })
})

test.describe("nested menu / keyboard navigation", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/menu/nested")
    createModels(page)
  })

  test("highlighting a submenu trigger doesn't open it", async () => {
    await highlightMoreTools()
    await moreTools.dontSeeContent()
  })

  test("open submenu with space", async () => {
    await highlightMoreTools()
    await root.pressKey(" ")
    await moreTools.seeContentIsFocused()
    await moreTools.seeItemIsHighlighted("Save Page As...")
  })

  test("open submenu with enter", async () => {
    await highlightMoreTools()
    await root.pressKey("Enter")
    await moreTools.seeContentIsFocused()
    await moreTools.seeItemIsHighlighted("Save Page As...")
  })

  test("open submenu with arrow right", async () => {
    await highlightMoreTools()
    await root.pressKey("ArrowRight")
    await moreTools.seeContentIsFocused()
    await moreTools.seeItemIsHighlighted("Save Page As...")
  })

  test("close submenu with arrow left", async () => {
    await highlightMoreTools()
    await root.pressKey("Enter")
    await moreTools.seeContentIsFocused()
    await root.pressKey("ArrowLeft")
    await moreTools.dontSeeContent()
    await root.seeContentIsFocused()
    await root.seeItemIsHighlighted("More Tools")
  })
})

test.describe("nested menu / keyboard typeahead", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/menu/nested")
    createModels(page)
  })

  test("parent menu", async () => {
    await root.clickTrigger()
    await root.seeContentIsFocused()

    await root.type("n")
    await root.seeItemIsHighlighted("New File")

    await root.type("n")
    await root.seeItemIsHighlighted("New Tab")

    await root.type("new w")
    await root.seeItemIsHighlighted("New Window")
  })

  test("nested menu", async () => {
    await root.clickTrigger()
    await root.seeContentIsFocused()

    await root.type("m")
    await root.seeItemIsHighlighted("More Tools")

    await root.pressKey("Enter")
    await moreTools.seeContentIsFocused()

    await moreTools.type("s")
    await moreTools.seeItemIsHighlighted("Switch Window")
  })
})

test.describe("nested menu / select item", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/menu/nested")
    createModels(page)
  })

  test("using keyboard", async () => {
    await highlightMoreTools()
    await root.pressKey("Enter")
    await moreTools.seeContentIsFocused()

    await moreTools.pressKey("ArrowDown")
    await moreTools.pressKey("ArrowDown")
    await moreTools.pressKey("ArrowDown")
    await moreTools.seeItemIsHighlighted("Open nested")
    await moreTools.pressKey("Enter")
    await openNested.seeContentIsFocused()

    await openNested.pressKey("Enter")
    await seeEveryMenuClosed()
  })

  test("using pointer click", async () => {
    await root.clickTrigger()
    await root.hoverItem("More Tools")
    await moreTools.hoverItem("Open nested")
    await openNested.hoverItem("Playground")
    await openNested.clickItem("Playground")
    await seeEveryMenuClosed()
  })

  test("selecting with the pointer shows no focus ring on the trigger", async () => {
    await root.clickTrigger()
    await root.hoverItem("More Tools")
    await moreTools.hoverItem("Open nested")
    await openNested.hoverItem("Playground")
    await openNested.clickItem("Playground")
    await seeEveryMenuClosed()
    await root.dontSeeTriggerFocusRing()
  })

  test("selecting with the keyboard shows the focus ring on the trigger", async () => {
    await highlightMoreTools()
    await root.pressKey("Enter")
    await moreTools.seeContentIsFocused()

    await moreTools.pressKey("Enter")
    await seeEveryMenuClosed()
    await root.seeTriggerFocusRing()
  })

  test("clicking outside or blur", async ({ page }) => {
    await root.clickTrigger()
    await root.hoverItem("More Tools")
    await page.mouse.move(10, 10)
    await clickOutside(page)
    await seeEveryMenuClosed()
  })
})

test.describe("nested menu / tab", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/menu/nested")
    createModels(page)
  })

  test("tab from a submenu closes every menu and moves past the root trigger", async ({ page }) => {
    await highlightMoreTools()
    await root.pressKey("Enter")
    await moreTools.seeContentIsFocused()

    await moreTools.pressKey("Tab")

    await root.dontSeeContent()
    await moreTools.dontSeeContent()
    await expect
      .poll(() => getFocusPosition(page.locator("[data-menu-trigger]"), { skip: "[data-menu-positioner]" }))
      .toBe("after")
  })
})

test.describe("nested menu / pointer movement", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/menu/nested")
    createModels(page)
  })

  test("should open submenu and not highlight its first item", async () => {
    await root.clickTrigger()
    await root.hoverItem("More Tools")

    await moreTools.seeContent()
    await moreTools.seeContentIsFocused()
    await root.seeItemIsHighlighted("More Tools")
    await moreTools.dontSeeHighlightedItem()
  })

  test("should not close when moving pointer to submenu and back to parent trigger", async () => {
    await root.clickTrigger()
    await root.hoverItem("More Tools")
    await moreTools.hoverItem("Save Page As...")
    await root.hoverItem("More Tools")

    await root.seeContent()
    await moreTools.seeContent()
  })

  test("should close submenu when moving pointer away", async ({ page }) => {
    await root.clickTrigger()
    await root.hoverItem("More Tools")
    await moreTools.seeContent()

    const box = await rect(triggerItem(page, "More Tools"))
    await page.mouse.move(box.x - 20, box.y + box.height / 2)

    await moreTools.dontSeeContent()
    await root.seeContentIsFocused()
  })

  test("should close open submenu when moving pointer to parent menu item", async () => {
    await root.clickTrigger()
    await root.seeContent()
    await root.hoverItem("More Tools")
    await moreTools.seeContent()

    await root.hoverItem("New Tab")

    await moreTools.dontSeeContent()
    await root.seeContent()
    await root.seeContentIsFocused()
    await root.seeItemIsHighlighted("New Tab")
  })
})

test.describe("nested menu / controlled", () => {
  const share = { trigger: testid("share"), menu: testid("share-submenu") }
  const exportMenu = { trigger: testid("export"), menu: testid("export-submenu") }

  test.beforeEach(async ({ page }) => {
    await page.goto("/menu/nested-controlled")
    createModels(page)
    await root.clickTrigger()
    await root.seeContent()
  })

  test("should only open the submenu the pointer rests on", async ({ page, ui }) => {
    // sweep past both submenu triggers before the open delay
    await ui.movePointerTo(share.trigger)
    await ui.movePointerTo(testid("delete"), 3)
    await page.waitForTimeout(400)
    await expect(page.locator(share.menu)).toBeHidden()
    await expect(page.locator(exportMenu.menu)).toBeHidden()

    await ui.movePointerTo(share.trigger)
    await expect(page.locator(share.menu)).toBeVisible()

    await ui.movePointerTo(testid("email"), 8)
    await page.waitForTimeout(400)
    await expect(page.locator(share.menu)).toBeVisible()
  })
})

test.describe("nested menu / real focus", () => {
  test.beforeEach(async ({ page, controls }) => {
    await page.goto("/menu/nested")
    await controls.bool("virtualFocus", false)
    createModels(page)
  })

  /** Opens the root menu and arrows onto "More Tools", which takes focus */
  async function focusMoreTools() {
    await highlightMoreTools()
    await root.seeItemIsFocused("More Tools")
  }

  test("arrow keys move focus into a submenu and back", async () => {
    await focusMoreTools()
    await root.pressKey("ArrowRight")
    await moreTools.seeItemIsFocused("Save Page As...")
    await root.pressKey("ArrowDown")
    await moreTools.seeItemIsFocused("Create Shortcuts")
    await root.pressKey("ArrowLeft")
    await moreTools.dontSeeContent()
    await root.seeItemIsFocused("More Tools")
  })

  test("arrow keys on a submenu item move through the parent menu", async () => {
    await focusMoreTools()
    await root.pressKey("ArrowDown")
    await root.seeItemIsFocused("Export")
    await moreTools.dontSeeContent()
    await root.pressKey("ArrowUp")
    await root.seeItemIsFocused("More Tools")
    await root.pressKey("ArrowUp")
    await root.seeItemIsFocused("New Window")
    await moreTools.dontSeeContent()
  })

  test("arrow keys still move past a submenu item after its submenu has opened and closed", async () => {
    await focusMoreTools()
    await root.pressKey("ArrowRight")
    await moreTools.seeItemIsFocused("Save Page As...")
    await root.pressKey("ArrowLeft")
    await root.seeItemIsFocused("More Tools")
    await root.pressKey("ArrowDown")
    await root.seeItemIsFocused("Export")
    await moreTools.dontSeeContent()
  })

  test("Enter and Space open a submenu and focus its first item", async () => {
    await focusMoreTools()
    await root.pressKey("Enter")
    await moreTools.seeItemIsFocused("Save Page As...")
    await root.pressKey("ArrowLeft")
    await root.seeItemIsFocused("More Tools")
    await root.pressKey(" ")
    await moreTools.seeItemIsFocused("Save Page As...")
  })

  test("Space while typing ahead doesn't open a submenu", async () => {
    await root.clickTrigger()
    await root.pressKey("ArrowDown")
    await root.type("more")
    await root.seeItemIsFocused("More Tools")
    await root.pressKey(" ")
    await moreTools.dontSeeContent()
    await root.seeItemIsFocused("More Tools")
  })

  test("ArrowLeft opens a submenu and ArrowRight closes it in RTL", async ({ controls }) => {
    await controls.select("dir", "rtl")
    await focusMoreTools()
    await root.pressKey("ArrowLeft")
    await moreTools.seeItemIsFocused("Save Page As...")
    await root.pressKey("ArrowRight")
    await moreTools.dontSeeContent()
    await root.seeItemIsFocused("More Tools")
  })

  test("arrow keys on a second-level submenu item move through its menu", async () => {
    await focusMoreTools()
    await root.pressKey("ArrowRight")
    await moreTools.seeItemIsFocused("Save Page As...")
    await root.pressKey("ArrowDown")
    await root.pressKey("ArrowDown")
    await root.pressKey("ArrowDown")
    await moreTools.seeItemIsFocused("Open nested")
    await root.pressKey("ArrowRight")
    await openNested.seeItemIsFocused("Welcome")
    await root.pressKey("ArrowLeft")
    await root.pressKey("ArrowDown")
    await moreTools.seeItemIsFocused("Switch Window")
    await openNested.dontSeeContent()
  })

  test("Escape in a submenu closes every menu and focuses the trigger", async () => {
    await focusMoreTools()
    await root.pressKey("ArrowRight")
    await moreTools.seeItemIsFocused("Save Page As...")
    await root.pressKey("Escape")
    await root.dontSeeContent()
    await root.seeTriggerIsFocused()
  })

  test("a submenu the pointer opens leaves focus on its trigger item", async () => {
    await root.clickTrigger()
    await root.hoverItem("More Tools")
    await moreTools.seeContent()
    await root.seeItemIsFocused("More Tools")
  })

  test("the keyboard moving off a submenu the pointer opened closes it", async () => {
    await root.clickTrigger()
    await root.hoverItem("More Tools")
    await moreTools.seeContent()
    await root.pressKey("ArrowDown")
    await root.seeItemIsFocused("Export")
    await moreTools.dontSeeContent()
  })

  test("ArrowRight enters a submenu the pointer opened", async () => {
    await root.clickTrigger()
    await root.hoverItem("More Tools")
    await moreTools.seeContent()
    await root.pressKey("ArrowRight")
    await moreTools.seeItemIsFocused("Save Page As...")
  })

  test("ArrowRight enters a submenu the pointer reopened after the keyboard closed it", async () => {
    await root.clickTrigger()
    await root.hoverItem("More Tools")
    await moreTools.seeContent()
    await root.pressKey("ArrowDown")
    await moreTools.dontSeeContent()
    await root.hoverItem("Go to Google...")
    await root.hoverItem("More Tools")
    await moreTools.seeContent()
    await root.pressKey("ArrowRight")
    await moreTools.seeItemIsFocused("Save Page As...")
  })

  test("hovering a submenu item focuses it", async () => {
    await root.clickTrigger()
    await root.hoverItem("More Tools")
    await moreTools.hoverItem("Create Shortcuts")
    await moreTools.seeItemIsFocused("Create Shortcuts")
  })

  test("a third-level submenu takes focus from the pointer and then the keyboard", async () => {
    await root.clickTrigger()
    await root.hoverItem("More Tools")
    await moreTools.hoverItem("Open nested")
    await openNested.hoverItem("Playground")
    await openNested.seeItemIsFocused("Playground")
    await root.pressKey("ArrowDown")
    await openNested.seeItemIsFocused("Export")
    await root.pressKey("ArrowLeft")
    await openNested.dontSeeContent()
    await moreTools.seeItemIsFocused("Open nested")
  })

  test("moving the pointer back to a parent item closes the submenu and focuses that item", async () => {
    await root.clickTrigger()
    await root.hoverItem("More Tools")
    await moreTools.hoverItem("Create Shortcuts")
    await moreTools.seeItemIsFocused("Create Shortcuts")
    await root.hoverItem("Go to Google...")
    await moreTools.dontSeeContent()
    await root.seeItemIsFocused("Go to Google...")
  })

  test("crossing a sibling on the way to a submenu doesn't move focus to it", async ({ page }) => {
    await root.clickTrigger()
    await root.hoverItem("More Tools")
    await moreTools.seeContent()

    const triggerBox = await rect(triggerItem(page, "More Tools"))
    const submenuBox = await moreTools.grabPositionerBox()
    if (!submenuBox) throw new Error("Submenu not found")
    await page.mouse.move(triggerBox.maxX - 5, triggerBox.maxY - 2, { steps: 2 })
    await page.mouse.move(submenuBox.x + 20, submenuBox.y + submenuBox.height / 2, { steps: 10 })

    await root.seeItemIsHighlighted("More Tools")
    await moreTools.seeContent()
    await root.dontSeeItemIsFocused("Export")
  })
})
