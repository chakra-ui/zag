import { SplitterModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../_test"

/** The sizes the example prints, rounded */
async function grabSizes(page: Page): Promise<number[]> {
  const text = await page.locator("main pre").textContent()
  return JSON.parse(text!).map((size: number) => Math.round(size))
}

async function seeSizes(page: Page, sizes: number[]) {
  await expect.poll(() => grabSizes(page)).toEqual(sizes)
}

const output = (page: Page, name: string) => page.getByRole("status", { name })

async function grabOutputSizes(page: Page) {
  const text = await output(page, "Sizes").textContent()
  return text!.split("/").map(Number)
}

const separator = (page: Page, id: string) => page.locator(`[role="separator"][data-id="${id}"]`)

async function dontSeeFocusRing(page: Page, id: string) {
  expect(await separator(page, id).evaluate((el) => el.matches(":focus-visible"))).toBe(false)
}

async function focusButtonBeforeSplitter(page: Page) {
  await page.locator("main").evaluate((main) => {
    const button = document.createElement("button")
    button.textContent = "Before splitter"
    main.prepend(button)
    button.focus()
  })
}

const openContextMenu = (page: Page) =>
  page.evaluate(() => document.dispatchEvent(new MouseEvent("contextmenu", { bubbles: true })))

async function separatorCenter(page: Page, id: string) {
  const box = await separator(page, id).boundingBox()
  if (!box) throw new Error(`Handle ${id} is not visible`)
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 }
}

/** Presses the pointer on a handle and moves it by `dx`, without releasing */
async function startDrag(page: Page, id: string, dx: number) {
  const start = await separatorCenter(page, id)
  await page.mouse.move(start.x, start.y)
  await page.mouse.down()
  await page.mouse.move(start.x + dx, start.y, { steps: 4 })
  return start
}

async function seeHandleMovedBy(I: SplitterModel, id: string, startX: number, dx: number) {
  await expect
    .poll(async () => {
      const box = await I.grabResizeTriggerBox(id)
      return Math.abs(box!.x + box!.width / 2 - startX - dx)
    })
    .toBeLessThanOrEqual(2)
}

async function grabHandleX(I: SplitterModel, id: string) {
  const box = await I.grabResizeTriggerBox(id)
  return box!.x + box!.width / 2
}

let I: SplitterModel

test.describe("splitter", () => {
  test.beforeEach(async ({ page }) => {
    I = new SplitterModel({ page })
    await page.goto("/splitter/basic")
  })

  test("should have no accessibility violations", async () => {
    await I.checkAccessibility()
  })

  test("should move focus to the next handle with Tab", async () => {
    await I.focusResizeTrigger("a:b")
    await I.pressKey("Tab")
    await I.seeResizeTriggerIsFocused("b:c")
  })

  test("should grow the panel with ArrowRight", async () => {
    await I.focusResizeTrigger("b:c")
    await I.pressKey("ArrowRight", 3)
    await I.seeResizeTriggerValue("b:c", 36)
  })

  test("should shrink the panel with ArrowLeft", async () => {
    await I.focusResizeTrigger("b:c")
    await I.pressKey("ArrowLeft", 3)
    await I.seeResizeTriggerValue("b:c", 30)
  })

  test("should resize with the keyboard when focused after hover", async ({ page }) => {
    await focusButtonBeforeSplitter(page)
    await I.hoverResizeTrigger("a:b")
    await I.pressKey("Tab")
    await I.seeResizeTriggerIsFocused("a:b")

    const value = await I.grabResizeTriggerValue("a:b")
    await I.pressKey("ArrowRight")
    await I.seeResizeTriggerValue("a:b", value + 1)
  })

  test("should keep pointer focus without showing the focus ring", async ({ page }) => {
    await I.dragResizeTrigger("a:b", { x: 20 })
    await I.seeResizeTriggerIsFocused("a:b")
    await dontSeeFocusRing(page, "a:b")

    const value = await I.grabResizeTriggerValue("a:b")
    await I.pressKey("ArrowRight")
    await I.seeResizeTriggerValue("a:b", value + 1)
  })

  test("should expose the separator orientation, perpendicular to the panel layout", async ({ controls }) => {
    await I.seeResizeTriggerOrientation("a:b", "vertical")
    await controls.select("orientation", "vertical")
    await I.seeResizeTriggerOrientation("a:b", "horizontal")
  })

  test("should lay out vertically", async ({ controls }) => {
    await controls.select("orientation", "vertical")
    await I.seeOrientation("vertical")
  })
})

test.describe("splitter / nested", () => {
  let outer: SplitterModel
  let inner: SplitterModel

  test.beforeEach(async ({ page }) => {
    outer = new SplitterModel({ locator: page.locator("[data-splitter-root]").first() })
    inner = new SplitterModel({ locator: page.locator("[data-splitter-root] [data-splitter-root]") })
    await page.goto("/splitter/nested")
  })

  test("should keep the inner layout when the outer splitter resizes", async () => {
    const initial = await inner.grabResizeTriggerValue("top:middle")
    await inner.dragResizeTrigger("top:middle", { y: 40, steps: 5 })
    const resized = await inner.grabResizeTriggerValue("top:middle")
    expect(resized).not.toBe(initial)

    await outer.dragResizeTrigger("left:center", { x: 40 })
    await inner.seeResizeTriggerValue("top:middle", resized)
  })
})

test.describe("splitter / keyboard", () => {
  test.beforeEach(({ page }) => {
    I = new SplitterModel({ page })
  })

  test("Home and End move the handle to its limits", async ({ page }) => {
    await page.goto("/splitter/events")
    await I.focusResizeTrigger("a:b")
    await I.pressKey("End")
    await I.seeResizeTriggerValue("a:b", 40)
    await I.pressKey("Home")
    await I.seeResizeTriggerValue("a:b", 5)
  })

  test("double-click resets the panel before the handle", async ({ page }) => {
    await page.goto("/splitter/basic")
    await I.focusResizeTrigger("a:b")
    await I.pressKey("ArrowRight", 2)
    await seeSizes(page, [35, 31, 33])
    await I.doubleClickResizeTrigger("a:b")
    await seeSizes(page, [33, 33, 33])
  })
})

test.describe("splitter / pointer", () => {
  test.beforeEach(({ page }) => {
    I = new SplitterModel({ page })
  })

  test("the handle follows the pointer", async ({ page }) => {
    await page.goto("/splitter/basic")
    const startX = await grabHandleX(I, "a:b")
    await I.dragResizeTrigger("a:b", { x: 200 })
    await seeHandleMovedBy(I, "a:b", startX, 200)
  })

  test("the handle follows the pointer with fixed-size content beside it", async ({ page }) => {
    await page.goto("/splitter/fixed-size")
    const startX = await grabHandleX(I, "left:")
    await I.dragResizeTrigger("left:", { x: 120 })
    await seeHandleMovedBy(I, "left:", startX, 120)
  })

  test("dragging right in RTL moves the handle right", async ({ page, controls }) => {
    await page.goto("/splitter/basic")
    await controls.select("dir", "rtl")
    const startX = await grabHandleX(I, "a:b")
    await I.dragResizeTrigger("a:b", { x: 100 })
    await seeHandleMovedBy(I, "a:b", startX, 100)
  })

  test("the cursor points the way the handle can still move in RTL", async ({ page, controls }) => {
    await page.goto("/splitter/basic")
    await controls.select("dir", "rtl")

    // the first panel is on the right, so it is smallest at the right edge
    const start = await startDrag(page, "a:b", 0)
    await page.mouse.move(start.x + 900, start.y, { steps: 20 })
    await expect(separator(page, "a:b")).toHaveCSS("cursor", "w-resize")

    await page.mouse.move(start.x - 900, start.y, { steps: 40 })
    await expect(separator(page, "a:b")).toHaveCSS("cursor", "e-resize")
    await page.mouse.up()
  })

  test("stops at a panel's max and follows the pointer back", async ({ page }) => {
    await page.goto("/splitter/events")
    // A's max is 40%, so dragging far right stops there, then dragging back works in the same gesture
    const start = await startDrag(page, "a:b", 600)
    await page.mouse.move(start.x - 50, start.y, { steps: 4 })
    await page.mouse.up()
    await expect.poll(() => I.grabResizeTriggerValue("a:b")).toBeLessThan(25)
  })

  test("takes space from the next panels once the neighbour reaches its min", async ({ page }) => {
    await page.goto("/splitter/events")
    await I.dragResizeTrigger("b:c", { x: -800 })
    const [a, b] = await grabOutputSizes(page)
    expect(b).toBe(20)
    expect(a).toBeLessThan(25)
  })

  test("a context menu during a drag ends the drag", async ({ page, ui }) => {
    await page.goto("/splitter/events")
    const start = await startDrag(page, "a:b", 40)
    const sizes = await output(page, "Sizes").textContent()
    await openContextMenu(page)
    await page.mouse.move(start.x + 200, start.y, { steps: 4 })
    await expect(output(page, "Sizes")).toHaveText(sizes!)
    await ui.mouseup()
  })

  test("one-sided handles resize with the keyboard and the pointer", async ({ page }) => {
    await page.goto("/splitter/fixed-size")
    await I.focusResizeTrigger("left:")
    await I.pressKey("ArrowRight", 2)
    await seeSizes(page, [52, 48])
    await I.dragResizeTrigger(":right", { x: -100 })
    expect((await grabSizes(page))[0]).toBeLessThan(52)
  })
})

test.describe("splitter / collapsible", () => {
  test.beforeEach(async ({ page }) => {
    I = new SplitterModel({ page })
    await page.goto("/splitter/collapsible")
    await I.focusResizeTrigger("a:b")
  })

  test("Enter collapses from the current size", async () => {
    await I.pressKey("ArrowLeft", 3)
    await I.seeResizeTriggerValue("a:b", 12)
    await I.pressKey("Enter")
    await I.seeResizeTriggerValue("a:b", 5)
  })

  test("Enter expands back to the size before the collapse", async () => {
    await I.pressKey("ArrowRight", 3)
    await I.seeResizeTriggerValue("a:b", 18)
    await I.pressKey("Enter")
    await I.seeResizeTriggerValue("a:b", 5)
    await I.pressKey("Enter")
    await I.seeResizeTriggerValue("a:b", 18)
  })

  test("expands back to the size before a drag collapsed it", async () => {
    await I.dragResizeTrigger("a:b", { x: -300 })
    await I.seeResizeTriggerValue("a:b", 5)
    await I.focusResizeTrigger("a:b")
    await I.pressKey("Enter")
    await I.seeResizeTriggerValue("a:b", 15)
  })

  test("the value never drops below aria-valuemin when collapsed", async () => {
    await I.pressKey("Enter")
    await I.seeResizeTriggerValue("a:b", 5)
    await I.seeResizeTriggerMinValue("a:b", 5)
  })
})

test.describe("splitter / layout changes", () => {
  test.beforeEach(({ page }) => {
    I = new SplitterModel({ page })
  })

  test("a pixel min applies when narrow and the size comes back when wide", async ({ page, ui }) => {
    await page.goto("/splitter/pixel-constraints")
    const wide = await I.grabPanelWidth("sidebar")
    await ui.resizeWindow({ width: 500, height: 800 })
    await I.seePanelWidth("sidebar", 240)
    await ui.resizeWindow({ width: 1280, height: 720 })
    await I.seePanelWidth("sidebar", wide)
  })

  test("hiding and showing a panel keeps the layout", async ({ page, ui }) => {
    await page.goto("/splitter/conditional")
    await I.dragResizeTrigger("left:center", { x: 150 })
    const widths = await I.grabPanelWidths()
    await ui.clickButton("Hide Right")
    await ui.clickButton("Show Right")
    await I.seePanelWidths(widths)
  })
})

test.describe("splitter / events", () => {
  test.beforeEach(async ({ page }) => {
    I = new SplitterModel({ page })
    await page.goto("/splitter/events")
  })

  test("reports each keyboard step and one resize end per drag", async ({ page }) => {
    await I.focusResizeTrigger("a:b")
    await I.pressKey("ArrowRight", 3)
    await expect(output(page, "Resize count")).toHaveText("3")

    await I.dragResizeTrigger("a:b", { x: 60 })
    // three keyboard steps, then one drag
    await expect(output(page, "Resize end reports")).toHaveText(/^(\d+\/\d+\/\d+,){3}\d+\/\d+\/\d+$/)
  })

  test("reports collapse and expand", async ({ page, ui }) => {
    await ui.clickButton("Collapse A")
    await expect(output(page, "Collapse reports")).toHaveText("collapse:a")
    await ui.clickButton("Expand A")
    await expect(output(page, "Collapse reports")).toHaveText("collapse:a,expand:a")
  })
})

test.describe("splitter / disabled handle", () => {
  test.beforeEach(async ({ page, ui }) => {
    I = new SplitterModel({ page })
    await page.goto("/splitter/events")
    await ui.clickButton("Disable second handle")
  })

  test("is marked disabled and can't be focused", async () => {
    await I.seeResizeTriggerIsDisabled("b:c")
  })

  test("F6 skips it", async () => {
    await I.focusResizeTrigger("a:b")
    await I.pressKey("F6")
    await I.seeResizeTriggerIsFocused("a:b")
  })

  test("can't be dragged", async ({ page }) => {
    const sizes = await output(page, "Sizes").textContent()
    await I.dragResizeTrigger("b:c", { x: -100 })
    await expect(output(page, "Sizes")).toHaveText(sizes!)
  })
})

test.describe("splitter / collapse threshold", () => {
  test.beforeEach(async ({ page }) => {
    I = new SplitterModel({ page })
    await page.goto("/splitter/collapsible")
    await I.focusResizeTrigger("a:b")
    await I.pressKey("Enter")
    await I.seeResizeTriggerValue("a:b", 5)
  })

  test("a short drag leaves a collapsed panel shut", async () => {
    // collapsed at 5 with a min of 10, so it opens past 2.5
    const total = (await I.grabPanelWidths()).reduce((sum, width) => sum + width, 0)
    await I.dragResizeTrigger("a:b", { x: Math.round((total * 2) / 100) })
    await I.seeResizeTriggerValue("a:b", 5)
  })

  test("a drag past half the gap opens it to its min", async () => {
    const total = (await I.grabPanelWidths()).reduce((sum, width) => sum + width, 0)
    await I.dragResizeTrigger("a:b", { x: Math.round((total * 3) / 100) })
    await I.seeResizeTriggerValue("a:b", 10)
  })
})

test.describe("splitter / disabled panel", () => {
  test.beforeEach(async ({ page, ui }) => {
    I = new SplitterModel({ page })
    await page.goto("/splitter/events")
    await ui.clickButton("Lock A")
  })

  test("disables the handles next to it", async () => {
    await I.seeResizeTriggerIsDisabled("a:b")
    await I.dontSeeResizeTriggerIsDisabled("b:c")
  })

  test("other handles can't push into it", async ({ page }) => {
    await I.dragResizeTrigger("b:c", { x: -800 })
    await expect(output(page, "Sizes")).toHaveText("25/20/55")
  })

  test("the API can't resize it", async ({ page, ui }) => {
    await ui.clickButton("Resize A to 200px")
    await ui.clickButton("Collapse A")
    await expect(output(page, "Sizes")).toHaveText("25/50/25")
  })
})

test.describe("splitter / disabled splitter", () => {
  test.beforeEach(async ({ page, ui }) => {
    I = new SplitterModel({ page })
    await page.goto("/splitter/events")
    await ui.clickButton("Disable splitter")
  })

  test("disables every handle", async ({ page }) => {
    await I.seeResizeTriggerIsDisabled("a:b")
    await I.seeResizeTriggerIsDisabled("b:c")
    await I.dragResizeTrigger("a:b", { x: 100 })
    await expect(output(page, "Sizes")).toHaveText("25/50/25")
  })

  test("the API still works", async ({ ui }) => {
    await ui.clickButton("Resize A to 200px")
    await I.seePanelWidth("a", 200, { tolerance: 2 })
  })
})

test.describe("splitter / api", () => {
  test.beforeEach(({ page }) => {
    I = new SplitterModel({ page })
  })

  test("resizePanel takes a size with a unit", async ({ page, ui }) => {
    await page.goto("/splitter/events")
    await ui.clickButton("Resize A to 200px")
    await I.seePanelWidth("a", 200, { tolerance: 2 })
  })

  test("onResize doesn't fire on mount", async ({ page }) => {
    await page.goto("/splitter/events")
    await expect(output(page, "Resize count")).toHaveText("0")
  })
})

test.describe("splitter / group resize behavior", () => {
  test.beforeEach(async ({ page }) => {
    I = new SplitterModel({ page })
    await page.goto("/splitter/group-resize-behavior")
  })

  test("a preserve-pixel-size panel keeps its width when the window resizes", async ({ ui }) => {
    const width = await I.grabPanelWidth("left")
    await ui.resizeWindow({ width: 900, height: 720 })
    await I.seePanelWidth("left", width, { tolerance: 2 })
    await ui.resizeWindow({ width: 1280, height: 720 })
    await I.seePanelWidth("left", width, { tolerance: 2 })
  })
})

test.describe("splitter / controlled", () => {
  test.beforeEach(async ({ page }) => {
    I = new SplitterModel({ page })
    await page.goto("/splitter/controlled")
  })

  test("follows sizes set by the parent", async ({ ui }) => {
    await ui.clickButton("Left wide")
    await I.seeResizeTriggerValue("left:center", 50)
    await ui.clickButton("Center wide")
    await I.seeResizeTriggerValue("left:center", 15)
  })

  test("reports drags back to the parent", async ({ page }) => {
    await I.focusResizeTrigger("left:center")
    await I.pressKey("ArrowRight", 2)
    await seeSizes(page, [27, 48, 25])
  })
})

test.describe("splitter / persistent layout", () => {
  test.beforeEach(async ({ page }) => {
    I = new SplitterModel({ page })
    await page.goto("/splitter/persistent-layout")
  })

  test("keeps the layout after a reload", async ({ page }) => {
    await I.focusResizeTrigger("nav:content")
    await I.pressKey("ArrowRight", 5)
    const sizes = await grabSizes(page)
    await page.reload()
    await seeSizes(page, sizes)
  })
})
