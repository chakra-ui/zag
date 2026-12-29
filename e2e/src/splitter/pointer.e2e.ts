import { SplitterModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"
import { grabSizes, seeSizes } from "./_utils"

const output = (page: Page, name: string) => page.getByRole("status", { name })

async function grabOutputSizes(page: Page) {
  const text = await output(page, "Sizes").textContent()
  return text!.split("/").map(Number)
}

const separator = (page: Page, id: string) => page.locator(`[role="separator"][data-id="${id}"]`)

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
