import { FloatingPanelModel } from "@zag-js/testing/playwright"
import { expect, test } from "../../_test"

let I: FloatingPanelModel

test.describe("floating-panel", () => {
  test.beforeEach(async ({ page }) => {
    I = new FloatingPanelModel({ page })
    await page.goto("/floating-panel/basic")
  })

  test("should have no accessibility violation", async () => {
    await I.clickTrigger()
    await I.checkAccessibility()
  })

  test("should open and close panel", async () => {
    await I.clickTrigger()
    await I.seeContent()

    await I.clickCloseTrigger()
    await I.dontSeeContent()
  })

  test("should minimize and restore panel", async () => {
    await I.clickTrigger()
    await I.seeContent()
    await I.seeBody()

    // Minimize
    await I.clickMinimizeTrigger()
    await I.seeIsMinimized()
    await I.dontSeeBody()

    // Restore
    await I.clickRestoreTrigger()
    await I.dontSeeIsMinimized()
    await I.seeBody()
  })

  test("should maximize and restore panel", async () => {
    await I.clickTrigger()
    await I.seeContent()
    const original = await I.grabContentBox()

    // Maximize
    await I.clickMaximizeTrigger()
    await I.seeIsMaximized()

    // Restore
    await I.clickRestoreTrigger()
    await I.dontSeeIsMaximized()
    await I.seeContentPosition({ x: original.x, y: original.y }, { within: 4 })
    await I.seeContentSize({ width: original.width, height: original.height }, { within: 4 })
  })

  test("should restore when double-clicking title while minimized", async () => {
    await I.clickTrigger()
    await I.seeContent()
    await I.seeBody()

    // Minimize
    await I.clickMinimizeTrigger()
    await I.seeIsMinimized()
    await I.dontSeeBody()

    // Double-click title should restore (not maximize)
    await I.doubleClickDragTrigger()
    await I.dontSeeIsMinimized()
    await I.dontSeeIsMaximized()
    await I.seeBody()
  })

  test("should restore when double-clicking title while maximized", async () => {
    await I.clickTrigger()
    await I.seeContent()

    // Maximize
    await I.clickMaximizeTrigger()
    await I.seeIsMaximized()

    // Double-click title should restore
    await I.doubleClickDragTrigger()
    await I.dontSeeIsMaximized()
  })

  test("should maximize when double-clicking title in default state", async () => {
    await I.clickTrigger()
    await I.seeContent()
    await I.dontSeeIsStaged()

    // Double-click title should maximize
    await I.doubleClickDragTrigger()
    await I.seeIsMaximized()
  })

  test("should close panel on escape", async () => {
    await I.clickTrigger()
    await I.seeContent()
    // focus lands in a frame, and Escape is only handled on the content
    await I.seeContentIsFocused()

    await I.pressKey("Escape")
    await I.dontSeeContent()
  })

  test("should restore to original size after minimize → double-click → restore flow", async () => {
    await I.clickTrigger()
    await I.seeContent()

    // Get original size
    const originalSize = await I.grabContentBox()

    // Minimize
    await I.clickMinimizeTrigger()
    await I.seeIsMinimized()

    // Double-click to restore
    await I.doubleClickDragTrigger()
    await I.dontSeeIsMinimized()

    // Size should be restored to original
    await I.seeContentSize({ width: originalSize.width, height: originalSize.height }, { within: 2.5 })
  })

  test("should restore to previous position after maximize in controlled page", async ({ page }) => {
    await page.goto("/floating-panel/controlled")
    await I.clickTrigger()
    await I.seeContent()

    await I.dragDragTrigger({ x: 140, y: 90 })
    const beforeMaximize = await I.grabContentBox()

    await I.clickMaximizeTrigger()
    await I.seeIsMaximized()

    await I.clickRestoreTrigger()
    await I.dontSeeIsMaximized()
    await I.seeContentPosition({ x: beforeMaximize.x, y: beforeMaximize.y }, { within: 4 })
  })

  test("should not report maximum update depth errors when resizing controlled page", async ({ page, ui }) => {
    await page.goto("/floating-panel/controlled")
    await I.clickTrigger()
    await I.seeContent()
    ui.clearConsoleMessages()

    await I.dragResizeTrigger("se", { x: 40, y: 30 })
    await I.dragResizeTrigger("se", { x: -30, y: -20 })
    await I.dragDragTrigger({ x: 30, y: 20 })

    await I.dragResizeTrigger("se", { x: 40, y: 30 })
    await I.dragResizeTrigger("se", { x: -30, y: -20 })
    await I.dragDragTrigger({ x: 30, y: 20 })

    await I.dragResizeTrigger("se", { x: 40, y: 30 })
    await I.dragResizeTrigger("se", { x: -30, y: -20 })
    await I.dragDragTrigger({ x: 30, y: 20 })

    await I.dragResizeTrigger("se", { x: 40, y: 30 })
    await I.dragResizeTrigger("se", { x: -30, y: -20 })
    await I.dragDragTrigger({ x: 30, y: 20 })

    await I.dragResizeTrigger("se", { x: 40, y: 30 })
    await I.dragResizeTrigger("se", { x: -30, y: -20 })
    await I.dragDragTrigger({ x: 30, y: 20 })

    await expect(page.getByText("ResizeObserver box:")).toBeVisible()
    await ui.dontSeeInConsole("Maximum update depth exceeded", 1500)
  })

  test("should prefer controlled open over defaultOpen on initialization", async ({ page }) => {
    await page.goto("/floating-panel/controlled")
    await I.dontSeeContent()

    await I.clickTrigger()
    await I.seeContent()
  })

  test("resizes from the keyboard grip", async ({ ui }) => {
    await I.clickTrigger()
    const { width, height } = await I.grabContentBox()

    await I.focusResizeTrigger()
    await I.pressKey("ArrowRight")
    await I.pressKey("ArrowDown")
    await I.seeContentSize({ width: width + 1, height: height + 1 }, { within: 0.25 })

    await I.pressKey("Shift+ArrowLeft")
    await I.seeContentSize({ width: width - 9, height: height + 1 }, { within: 0.25 })
    await expect(ui.liveRegion()).toHaveText(`Window resized to ${width - 9} by ${height + 1}`)
  })

  test("End on the keyboard grip grows the panel to the boundary, Home shrinks it", async ({ page }) => {
    await I.clickTrigger()
    const before = await I.grabContentBox()

    await I.focusResizeTrigger()
    await I.pressKey("End")
    const viewport = page.viewportSize()!
    await expect.poll(async () => Math.round(right(await I.grabContentBox()))).toBe(viewport.width)
    await expect.poll(async () => Math.round(bottom(await I.grabContentBox()))).toBe(viewport.height)

    await I.pressKey("Home")
    await expect.poll(async () => (await I.grabContentBox()).width).toBeLessThan(before.width)
  })

  test("hides the pointer-only resize triggers from assistive tech", async ({ page }) => {
    await I.clickTrigger()
    await expect(page.getByRole("button", { name: "Resize window" })).toHaveAttribute("tabindex", "0")
    await expect(page.locator("[data-floating-panel-resize-trigger][aria-hidden=true]")).toHaveCount(7)
  })

  test("announces a keyboard move", async ({ ui }) => {
    await I.clickTrigger()
    await I.focusContent()
    await I.pressKey("ArrowRight")
    await expect(ui.liveRegion()).toContainText("Window moved to")
  })

  test("doesn't announce a click on the drag trigger", async ({ ui }) => {
    await I.clickTrigger()
    // the title, clear of the header's buttons
    await I.clickDragTrigger({ position: { x: 40, y: 10 } })
    // read once after the region's posting delay; a retrying assertion would pass once it clears
    await ui.wait(500)
    expect(await ui.liveRegion().textContent()).toBe("")
  })

  test("keeps arrow keys physical in RTL", async ({ controls }) => {
    await controls.select("dir", "rtl")
    await I.clickTrigger()
    const before = await I.grabContentBox()

    await I.focusContent()
    await I.pressKey("ArrowRight")

    expect((await I.grabContentBox()).x).toBeGreaterThan(before.x)
  })

  test("snaps a pointer resize to the grid", async ({ controls }) => {
    await controls.num("gridSize", "20")
    await I.clickTrigger()
    const before = await I.grabContentBox()

    await I.dragResizeTrigger("se", { x: 33, y: 47 })
    const after = await I.grabContentBox()

    // the moved edges land on grid lines
    expect(Math.round(after.x + after.width) % 20).toBe(0)
    expect(Math.round(after.y + after.height) % 20).toBe(0)
    expect(after.width).toBeGreaterThan(before.width)
  })

  test("[controlled] stays open from the close button until open changes", async ({ page, ui }) => {
    await page.goto("/floating-panel/controlled")
    await page.getByRole("checkbox", { name: "Keep open" }).check()
    await I.clickTrigger()
    await I.seeContentIsFocused()

    await I.clickCloseTrigger()
    // a wrong close would land within a few frames
    await ui.wait(200)
    await I.seeContent()

    await page.getByRole("button", { name: "Close panel" }).click()
    await I.dontSeeContent()
    await I.seeTriggerIsFocused()
  })

  test("[controlled] reopens at its first position after a move", async ({ page }) => {
    await page.goto("/floating-panel/controlled")
    await I.clickTrigger()
    await I.seeContentIsFocused()
    const start = await I.grabContentBox()

    await I.dragDragTrigger({ x: 140, y: 90 })
    await I.seeContentPosition({ x: start.x + 140, y: start.y + 90 })

    await I.clickCloseTrigger()
    await I.dontSeeContent()
    await I.seeTriggerIsFocused()

    await I.clickTrigger()
    await I.seeContentPosition({ x: start.x, y: start.y })
  })

  test("[controlled] reopens at its normal size after being maximized", async ({ page }) => {
    await page.goto("/floating-panel/controlled")
    await I.clickTrigger()
    await I.seeContentIsFocused()
    const start = await I.grabContentBox()

    await I.clickMaximizeTrigger()
    await I.seeIsMaximized()

    await I.clickCloseTrigger()
    await I.dontSeeContent()

    await I.clickTrigger()
    await I.dontSeeIsMaximized()
    await I.seeContentSize({ width: start.width, height: start.height })
  })

  test("should revert position when pressing escape during drag", async ({ page }) => {
    await I.clickTrigger()
    await I.seeContent()
    const original = await I.grabContentBox()

    // Start dragging then press Escape mid-drag
    const box = await I.grabContentBox()
    await page.mouse.move(box.x + 50, box.y + 10)
    await page.mouse.down()
    await page.mouse.move(box.x + 200, box.y + 150, { steps: 5 })
    await page.keyboard.press("Escape")
    await page.mouse.up()

    await I.seeContentPosition({ x: original.x, y: original.y }, { within: 4 })
  })

  test("should revert size when pressing escape during resize", async ({ page }) => {
    await I.clickTrigger()
    await I.seeContent()
    const original = await I.grabContentBox()

    // Start resizing then press Escape mid-resize
    await page.mouse.move(original.x + original.width, original.y + original.height)
    await page.mouse.down()
    await page.mouse.move(original.x + original.width + 100, original.y + original.height + 80, { steps: 5 })
    await page.keyboard.press("Escape")
    await page.mouse.up()

    await I.seeContentSize({ width: original.width, height: original.height }, { within: 4 })
  })

  test("should support api.setPosition and api.setSize in controlled page", async ({ page }) => {
    await page.goto("/floating-panel/controlled")
    await I.clickTrigger()
    await I.seeContent()

    await page.getByRole("button", { name: "API set position: (48, 48)" }).click()
    await I.seeContentPosition({ x: 48, y: 48 }, { within: 5 })

    await page.getByRole("button", { name: "API set size: 440x300" }).click()
    await I.seeContentSize({ width: 440, height: 300 }, { within: 5 })
  })

  test("closing the topmost panel promotes the next panel to topmost", async ({ page }) => {
    await page.goto("/floating-panel/stacking")

    await page.getByTestId("trigger-A").click()
    await page.getByTestId("trigger-B").click()

    await expect(page.getByTestId("content-B")).toHaveAttribute("data-topmost", "")
    await expect(page.getByTestId("content-A")).toHaveAttribute("data-behind", "")

    await page.getByTestId("close-B").click()

    await expect(page.getByTestId("content-A")).toHaveAttribute("data-topmost", "")
    await expect(page.getByTestId("content-B")).not.toHaveAttribute("data-topmost", "")
  })

  test("the positioner's z-index comes from css", async ({ page }) => {
    await page.addStyleTag({ content: `${positioner} { z-index: calc(1400 + var(--layer-index)); }` })
    await I.clickTrigger()
    await expect.poll(() => page.locator(positioner).evaluate((el) => getComputedStyle(el).zIndex)).toBe("1400")
  })

  test("focusing a panel raises its positioner above the other panels", async ({ page }) => {
    await page.goto("/floating-panel/stacking")

    const zIndex = (name: string) =>
      page.getByTestId(`positioner-${name}`).evaluate((el) => Number(getComputedStyle(el).zIndex))

    await page.getByTestId("trigger-A").click()
    await page.getByTestId("trigger-B").click()

    await expect(page.getByTestId("content-B")).toHaveAttribute("data-topmost", "")
    expect(await zIndex("B")).toBeGreaterThan(await zIndex("A"))

    await page.getByTestId("content-A").focus()

    await expect(page.getByTestId("content-A")).toHaveAttribute("data-topmost", "")
    expect(await zIndex("A")).toBeGreaterThan(await zIndex("B"))
  })

  test("respects a CSS z-index on the positioner", async ({ page }) => {
    await page.goto("/floating-panel/stacking")
    await page.addStyleTag({ content: ".custom-layer { z-index: 1400; }" })
    const positioner = page.getByTestId("positioner-A")
    await positioner.evaluate((el) => el.classList.add("custom-layer"))

    await page.getByTestId("trigger-A").click()
    await expect(positioner).toHaveCSS("z-index", "1400")
  })

  test("composes the panel stack with a CSS base z-index", async ({ page }) => {
    await page.goto("/floating-panel/stacking")
    await page.addStyleTag({ content: ".custom-layer { z-index: calc(1400 + var(--layer-index, 0)); }" })
    const a = page.getByTestId("positioner-A")
    const b = page.getByTestId("positioner-B")
    await a.evaluate((el) => el.classList.add("custom-layer"))
    await b.evaluate((el) => el.classList.add("custom-layer"))

    await page.getByTestId("trigger-A").click()
    await page.getByTestId("trigger-B").click()
    await expect(a).toHaveCSS("z-index", "1400")
    await expect(b).toHaveCSS("z-index", "1401")
    await expect(page.getByTestId("content-B")).toBeFocused()

    await page.getByTestId("content-A").focus()
    await expect(a).toHaveCSS("z-index", "1401")
    await expect(b).toHaveCSS("z-index", "1400")

    await page.getByTestId("close-A").click()
    await expect(b).toHaveCSS("z-index", "1400")
  })
})

const positioner = "[data-floating-panel-positioner]"

function right(box: { x: number; width: number }) {
  return box.x + box.width
}

function bottom(box: { y: number; height: number }) {
  return box.y + box.height
}
