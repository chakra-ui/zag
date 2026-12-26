import { TooltipModel } from "@zag-js/testing/playwright"
import { expect, test } from "../../_test"
import { rect } from "../../_utils"

const trigger = (id: number) => `[data-tooltip-trigger][data-value="${id}"]`
const content = "[data-tooltip-content]"
const positioner = "[data-tooltip-positioner]"

test.describe("tooltip / multiple triggers", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/tooltip/multiple-trigger")
  })

  test("should open tooltip on hover", async ({ page }) => {
    await page.hover(trigger(1))
    await expect(page.locator(content)).toBeVisible()
    await expect(page.locator(content)).toContainText("Laptop")
  })

  test("should switch triggers on hover", async ({ page }) => {
    // Hover first trigger
    await page.hover(trigger(1))
    await expect(page.locator(content)).toBeVisible()
    await expect(page.locator(content)).toContainText("Laptop")

    // Hover different trigger - tooltip should show different content
    await page.hover(trigger(3))
    await expect(page.locator(content)).toBeVisible()
    await expect(page.locator(content)).toContainText("Keyboard")
  })

  test("should reposition when switching triggers", async ({ page }) => {
    // Hover last trigger
    await page.hover(trigger(5))
    await expect(page.locator(content)).toBeVisible()
    const pos1 = await rect(page.locator(positioner))

    // Hover first trigger
    await page.hover(trigger(1))
    await expect(page.locator(content)).toBeVisible()
    const pos2 = await rect(page.locator(positioner))

    // Y position should be different
    expect(pos2.y).toBeLessThan(pos1.y)
  })

  test("should close tooltip on mouse leave", async ({ page }) => {
    await page.hover(trigger(1))
    await expect(page.locator(content)).toBeVisible()

    // Move mouse away
    await page.mouse.move(0, 0)
    await expect(page.locator(content)).toBeHidden()
  })

  test("should open tooltip on keyboard focus", async ({ page }) => {
    // Focus trigger 2 directly, then Shift+Tab to trigger 1
    // This establishes keyboard modality via Tab navigation
    await page.locator(trigger(2)).focus()
    await page.keyboard.press("Shift+Tab")
    await expect(page.locator(trigger(1))).toBeFocused()
    await expect(page.locator(content)).toBeVisible()
    await expect(page.locator(content)).toContainText("Laptop")
  })

  test("should close tooltip on escape", async ({ page }) => {
    await page.hover(trigger(1))
    await expect(page.locator(content)).toBeVisible()

    await page.keyboard.press("Escape")
    await expect(page.locator(content)).toBeHidden()
  })

  test("should set data-current on active trigger", async ({ page }) => {
    await page.hover(trigger(2))
    await expect(page.locator(content)).toBeVisible()

    await expect(page.locator(trigger(2))).toHaveAttribute("data-current", "")
    await expect(page.locator(trigger(1))).not.toHaveAttribute("data-current")
  })

  test("should switch triggers on keyboard navigation", async ({ page }) => {
    // Click first trigger then use Tab to navigate
    await page.click(trigger(1))
    await expect(page.locator(trigger(1))).toBeFocused()

    // Tab to next trigger - tooltip should switch (trigger 2 = Mouse)
    await page.keyboard.press("Tab")
    await expect(page.locator(trigger(2))).toBeFocused()
    await expect(page.locator(content)).toBeVisible()
    await expect(page.locator(content)).toContainText("Mouse")
  })

  test("switched to by hover, stays closed after escape", async ({ page }) => {
    const I = new TooltipModel({ locator: page.locator("main") })
    await page.clock.install()
    await page.goto("/tooltip/multiple-trigger")

    await I.focusTrigger({ value: "2" })
    await I.pressKey("Shift+Tab")
    await expect(page.locator(content)).toContainText("Laptop")

    await I.hoverTrigger({ value: "2" })
    await expect(page.locator(content)).toContainText("Mouse")
    await I.pressKey("Escape")
    await expect(page.locator(content)).toBeHidden()

    await page.locator(trigger(2)).hover({ position: { x: 4, y: 4 } })
    await page.clock.runFor(1000)
    await expect(page.locator(content)).toBeHidden()
  })

  test("opens on another trigger after escape closed it from the content", async ({ page }) => {
    const I = new TooltipModel({ locator: page.locator("main") })
    await page.clock.install()
    await page.goto("/tooltip/multiple-trigger")

    await I.hoverTrigger({ value: "1" })
    await page.clock.runFor(1000)
    await expect(page.locator(content)).toContainText("Laptop")

    const box = await rect(page.locator(content))
    await page.mouse.move(box.midX, box.midY, { steps: 5 })
    await I.pressKey("Escape")
    await expect(page.locator(content)).toBeHidden()

    await I.hoverTrigger({ value: "2" })
    await page.clock.runFor(1000)
    await expect(page.locator(content)).toContainText("Mouse")
  })
})
