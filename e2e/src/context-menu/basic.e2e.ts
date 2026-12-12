import { MenuModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"

/** The context trigger's center, in px from its top-left corner */
async function center(I: MenuModel) {
  const box = await I.grabContextTriggerBox()
  return { x: Math.round(box!.width / 2), y: Math.round(box!.height / 2) }
}

/** Near the context trigger's right edge, where the menu has no room to open to the right */
async function nearRightEdge(I: MenuModel) {
  const box = await I.grabContextTriggerBox()
  return { x: Math.round(box!.width - 4), y: Math.round(box!.height / 2) }
}

// Shift+F10 doesn't fire `contextmenu` on every platform, so dispatch it on the focused trigger
async function openWithKeyboard(page: Page) {
  const trigger = page.locator("[data-menu-context-trigger]")
  await trigger.evaluate((el) => {
    el.tabIndex = 0
    el.focus()
  })
  await trigger.dispatchEvent("contextmenu", { button: -1 })
}

/** Records where the open menu is drawn on screen, to catch a single misplaced frame */
async function recordMenuPositions(page: Page) {
  await page.evaluate(() => {
    const win = window as any
    win.__menuPositions = new Set<string>()
    const record = () => {
      const content = document.querySelector("[data-menu-content][data-state=open]")
      const rect = content?.getBoundingClientRect()
      if (rect && rect.bottom > 0) win.__menuPositions.add(`${Math.round(rect.left)},${Math.round(rect.top)}`)
    }
    new MutationObserver(record).observe(document.body, { attributes: true, subtree: true })
    const loop = () => {
      record()
      requestAnimationFrame(loop)
    }
    requestAnimationFrame(loop)
  })
}

async function seeMenuOpenedInOnePosition(page: Page) {
  const positions = await page.evaluate(() => [...(window as any).__menuPositions])
  expect(positions).toHaveLength(1)
}

let I: MenuModel

test.describe("context menu", () => {
  test.beforeEach(async ({ page }) => {
    I = new MenuModel({ page })
    await page.goto("/context-menu/basic")
  })

  test("should open on right click", async () => {
    await I.rightClickContextTrigger()

    await I.seeContent()
    await I.seeContentIsFocused()

    await I.pressKey("Escape")
    await I.dontSeeContent()
  })

  test("keyboard navigation works", async () => {
    await I.rightClickContextTrigger()

    await I.seeContent()
    await I.seeContentIsFocused()

    await I.pressKey("ArrowDown", 3)
    await I.seeItemIsHighlighted("Delete")
  })

  test("should reposition when right-clicking at same coordinates", async () => {
    const point = await center(I)

    // Right click to open context menu
    await I.rightClickContextTrigger()
    await I.seeContent()
    await I.seeContentIsNear(point)

    // Left click to close menu without moving mouse
    await I.clickContextTrigger()
    await I.dontSeeContent()

    // Right click again at same coordinates
    await I.rightClickContextTrigger()
    await I.seeContent()
    await I.seeContentIsNear(point)
  })

  test("should open at the touch point on long-press", async () => {
    const point = await center(I)
    // the long-press timer opens the menu after 700ms
    await I.longPressContextTrigger({ position: point })

    await I.seeContent()
    await I.seeContentIsNear(point)
  })

  test("should open in place on long-press near the edge", async ({ page }) => {
    const point = await nearRightEdge(I)
    await recordMenuPositions(page)
    await I.longPressContextTrigger({ position: point })

    await I.seeContent()
    await I.seeContentIsNear(point)
    await seeMenuOpenedInOnePosition(page)
  })

  test("should reopen in place at a new point", async ({ page }) => {
    const point = await center(I)
    await I.rightClickContextTrigger({ position: point })
    await I.seeContent()
    await I.pressKey("Escape")
    await I.dontSeeContent()

    const nextPoint = { x: point.x - 60, y: point.y - 20 }
    await recordMenuPositions(page)
    await I.rightClickContextTrigger({ position: nextPoint })

    await I.seeContent()
    await I.seeContentIsNear(nextPoint)
    await seeMenuOpenedInOnePosition(page)
  })

  test("should keep a long-press through a small finger jitter", async () => {
    const point = await center(I)
    await I.longPressContextTrigger({ position: point, moveTo: { x: point.x + 4, y: point.y + 3 } })
    await I.seeContent()
  })

  test("should not open when the finger moves away to scroll", async () => {
    const point = await center(I)
    await I.longPressContextTrigger({ position: point, moveTo: { x: point.x, y: point.y + 40 }, duration: 1000 })
    await I.dontSeeContent()
  })
})

test.describe("context menu / controlled", () => {
  test.beforeEach(async ({ page }) => {
    I = new MenuModel({ page })
    await page.goto("/context-menu/controlled")
  })

  test("should not open on tap", async ({ ui }) => {
    const point = await center(I)
    await I.tapContextTrigger({ position: point })

    await ui.wait(1000)
    await I.dontSeeContent()
  })

  test("should open at the pointer on right click", async () => {
    const point = await center(I)
    await I.rightClickContextTrigger({ position: point })

    await I.seeContent()
    await I.seeContentIsNear(point)
  })

  test("should open at the touch point on long-press", async () => {
    const point = await center(I)
    await I.longPressContextTrigger({ position: point })

    await I.seeContent()
    await I.seeContentIsNear(point)
  })
})

async function returnsFocusOnEscape() {
  await I.pressKey("Escape")
  await I.dontSeeContent()
  await I.seeContextTriggerIsFocused()
}

async function returnsFocusAfterKeyboardSelection() {
  await I.pressKey("ArrowDown")
  await I.pressKey("Enter")
  await I.dontSeeContent()
  await I.seeContextTriggerIsFocused()
}

async function keepsFocusOnOutsideControl(page: Page) {
  await page.evaluate(() => {
    const input = document.createElement("input")
    input.id = "outside-input"
    // above the trigger, where the menu doesn't cover it
    document.querySelector("main")!.prepend(input)
  })
  await page.click("#outside-input")
  await I.dontSeeContent()
  await expect(page.locator("#outside-input")).toBeFocused()
}

test.describe("context menu / basic / return focus", () => {
  test.beforeEach(async ({ page }) => {
    I = new MenuModel({ page })
    await page.goto("/context-menu/basic")
    await openWithKeyboard(page)
    await I.seeContentIsFocused()
  })

  test("should return focus to the trigger on escape", async () => {
    await returnsFocusOnEscape()
  })

  test("should return focus to the trigger after keyboard selection", async () => {
    await returnsFocusAfterKeyboardSelection()
  })

  test("should keep focus on an outside control that dismisses the menu", async ({ page }) => {
    await keepsFocusOnOutsideControl(page)
  })
})

test.describe("context menu / lazy-mount / return focus", () => {
  test.beforeEach(async ({ page }) => {
    I = new MenuModel({ page })
    await page.goto("/context-menu/lazy-mount")
    await openWithKeyboard(page)
    await I.seeContentIsFocused()
  })

  test("should return focus to the trigger on escape", async () => {
    await returnsFocusOnEscape()
  })

  test("should return focus to the trigger after keyboard selection", async () => {
    await returnsFocusAfterKeyboardSelection()
  })

  test("should keep focus on an outside control that dismisses the menu", async ({ page }) => {
    await keepsFocusOnOutsideControl(page)
  })
})

test.describe("context menu / controlled / return focus", () => {
  test.beforeEach(async ({ page }) => {
    I = new MenuModel({ page })
    await page.goto("/context-menu/controlled")
    await openWithKeyboard(page)
    await I.seeContentIsFocused()
  })

  test("should return focus to the trigger on escape", async () => {
    await returnsFocusOnEscape()
  })

  test("should return focus to the trigger after keyboard selection", async () => {
    await returnsFocusAfterKeyboardSelection()
  })

  test("should keep focus on an outside control that dismisses the menu", async ({ page }) => {
    await keepsFocusOnOutsideControl(page)
  })
})

test("context menu / should keep focus in the menu when it reopens before focus returns", async ({ page }) => {
  I = new MenuModel({ page })
  await page.goto("/context-menu/basic")
  await openWithKeyboard(page)
  await I.seeContentIsFocused()

  // Close and reopen in the same task, before the deferred focus return runs
  await page.evaluate(() => {
    const content = document.querySelector("[data-menu-content]")!
    const trigger = document.querySelector("[data-menu-context-trigger]")!
    content.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }))
    trigger.dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, cancelable: true, button: -1 }))
  })

  await I.seeContent()
  await I.seeContentIsFocused()
})
