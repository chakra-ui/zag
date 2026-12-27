import { test, expect } from "./_test"
import { a11y, clickControls, controls, testid, part } from "./_utils"

test.describe("splitter", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/splitter/basic")
  })

  test("should have no accessibility violations", async ({ page }) => {
    await a11y(page)
  })

  test("should be focused on next splitter when tabbed", async ({ page }) => {
    await page.click(part("root"))
    await page.keyboard.press("Tab")

    expect(page.locator(testid("trigger-b:c"))).toHaveAttribute("data-focus", "")
  })

  test("should increase panel when arrow right pressed", async ({ page }) => {
    await page.click("main")

    await page.keyboard.press("Tab")
    await page.keyboard.press("ArrowRight")
    await page.keyboard.press("ArrowRight")
    await page.keyboard.press("ArrowRight")

    expect(page.locator(part("resize-trigger")).nth(1)).toHaveAttribute("aria-valuenow", "36")
  })

  test("should resize with keyboard when focused after hover", async ({ page }) => {
    const trigger = page.locator(part("resize-trigger")).first()

    await page.locator("main").evaluate((main) => {
      const button = document.createElement("button")
      button.textContent = "Before splitter"
      main.prepend(button)
      button.focus()
    })

    await trigger.hover()
    await page.keyboard.press("Tab")

    await expect(trigger).toBeFocused()
    const value = Number(await trigger.getAttribute("aria-valuenow"))

    await page.keyboard.press("ArrowRight")

    await expect(trigger).toHaveAttribute("aria-valuenow", String(value + 1))
  })

  test("should follow the pointer when dragged in rtl", async ({ page }) => {
    await clickControls(page)
    await controls(page).select("dir", "rtl")

    const trigger = page.locator(part("resize-trigger")).first()
    const before = await trigger.boundingBox()
    if (!before) throw new Error("Resize trigger is not visible")

    const x = before.x + before.width / 2
    const y = before.y + before.height / 2
    await page.mouse.move(x, y)
    await page.mouse.down()
    await page.mouse.move(x - 40, y, { steps: 4 })
    await page.mouse.up()

    const after = await trigger.boundingBox()
    expect(after!.x).toBeLessThan(before.x - 30)
  })

  test("should point the cursor the way the handle can still move in rtl", async ({ page }) => {
    await clickControls(page)
    await controls(page).select("dir", "rtl")

    const trigger = page.locator(part("resize-trigger")).first()
    const root = await page.locator(part("root")).first().boundingBox()
    const box = await trigger.boundingBox()
    if (!root || !box) throw new Error("Splitter is not visible")

    const y = box.y + box.height / 2
    await page.mouse.move(box.x + box.width / 2, y)
    await page.mouse.down()

    // the first panel is on the right, so it is smallest at the right edge
    await page.mouse.move(root.x + root.width + 40, y, { steps: 20 })
    await expect(trigger).toHaveCSS("cursor", "w-resize")

    await page.mouse.move(root.x - 40, y, { steps: 20 })
    await expect(trigger).toHaveCSS("cursor", "e-resize")

    await page.mouse.up()
  })

  test("should keep pointer focus without showing keyboard focus styles", async ({ page }) => {
    const trigger = page.locator(part("resize-trigger")).first()
    const box = await trigger.boundingBox()
    if (!box) throw new Error("Resize trigger is not visible")

    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
    await page.mouse.down()
    await page.mouse.move(box.x + box.width / 2 + 20, box.y + box.height / 2)
    await page.mouse.up()

    await expect(trigger).toBeFocused()
    expect(await trigger.evaluate((element) => element.matches(":focus-visible"))).toBe(false)

    const value = Number(await trigger.getAttribute("aria-valuenow"))
    await page.keyboard.press("ArrowRight")

    await expect(trigger).toHaveAttribute("aria-valuenow", String(value + 1))
  })

  test("should decrease panel when arrow left pressed", async ({ page }) => {
    await page.click("main")

    await page.keyboard.press("Tab")
    await page.keyboard.press("ArrowLeft")
    await page.keyboard.press("ArrowLeft")
    await page.keyboard.press("ArrowLeft")

    expect(page.locator(part("resize-trigger")).nth(1)).toHaveAttribute("aria-valuenow", "30")
  })

  test("should expose the separator orientation, perpendicular to the panel layout", async ({ page }) => {
    const trigger = page.locator(part("resize-trigger")).first()
    await expect(trigger).toHaveAttribute("aria-orientation", "vertical")

    await controls(page).select("orientation", "vertical")
    await expect(trigger).toHaveAttribute("aria-orientation", "horizontal")
  })

  test("should manage splitter panels when vertical orientation", async ({ page }) => {
    await controls(page).select("orientation", "vertical")

    expect(page.locator(part("root"))).toHaveAttribute("data-orientation", "vertical")
    expect(page.locator(part("panel")).first()).toHaveAttribute("data-orientation", "vertical")
    expect(page.locator(part("resize-trigger")).first()).toHaveAttribute("data-orientation", "vertical")
  })
})

test.describe("splitter / nested", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/splitter/nested")
  })

  test("should keep the inner layout when the outer splitter resizes", async ({ page }) => {
    const innerTrigger = page.locator(part("resize-trigger")).and(page.locator('[data-id="top:middle"]'))
    const outerTrigger = page.locator(part("resize-trigger")).and(page.locator('[data-id="left:center"]'))

    const initialValue = await innerTrigger.getAttribute("aria-valuenow")
    const innerBox = await innerTrigger.boundingBox()
    if (!innerBox) throw new Error("Inner resize trigger is not visible")

    await page.mouse.move(innerBox.x + innerBox.width / 2, innerBox.y + innerBox.height / 2)
    await page.mouse.down()
    await page.mouse.move(innerBox.x + innerBox.width / 2, innerBox.y + innerBox.height / 2 + 40, { steps: 5 })
    await page.mouse.up()

    const value = await innerTrigger.getAttribute("aria-valuenow")
    expect(value).not.toBe(initialValue)

    const outerBox = await outerTrigger.boundingBox()
    if (!outerBox) throw new Error("Outer resize trigger is not visible")

    await page.mouse.move(outerBox.x + outerBox.width / 2, outerBox.y + 10)
    await page.mouse.down()
    await page.mouse.move(outerBox.x + outerBox.width / 2 + 40, outerBox.y + 10, { steps: 5 })
    await page.mouse.up()

    await expect(innerTrigger).toHaveAttribute("aria-valuenow", value!)
  })
})
