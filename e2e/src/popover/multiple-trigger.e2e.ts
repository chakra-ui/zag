import { expect, test } from "../../_test"
import { rect } from "../../_utils"
import { PopoverModel } from "@zag-js/testing/playwright"

const trigger = (id: number) => `[data-popover-trigger][data-value="${id}"]`
const content = "[data-popover-content]"
const positioner = "[data-popover-positioner]"
const closeTrigger = "[data-popover-close-trigger]"

test.describe("popover / multiple triggers", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/popover/multiple-trigger")
  })

  test("should open popover from trigger", async ({ page }) => {
    await page.click(trigger(1))
    await expect(page.locator(content)).toBeVisible()
    await expect(page.locator(content)).toContainText("Project Proposal.pdf")
  })

  test("should switch triggers while popover is open", async ({ page }) => {
    // Open from last trigger so it doesn't cover others
    await page.click(trigger(5))
    await expect(page.locator(content)).toBeVisible()
    await expect(page.locator(content)).toContainText("Code Review.md")

    // Click first trigger - popover should show different content
    await page.click(trigger(1))
    await expect(page.locator(content)).toBeVisible()
    await expect(page.locator(content)).toContainText("Project Proposal.pdf")
  })

  test("should reposition when switching triggers", async ({ page }) => {
    // Open from last trigger
    await page.click(trigger(5))
    const pos1 = await rect(page.locator(positioner))

    // Switch to first trigger
    await page.click(trigger(1))
    await expect(page.locator(content)).toBeVisible()
    // Y position should be different
    await expect(async () => {
      const pos2 = await rect(page.locator(positioner))
      expect(pos2.y).toBeLessThan(pos1.y)
    }).toPass()
  })

  test("should close popover on close trigger", async ({ page }) => {
    await page.click(trigger(1))
    await expect(page.locator(content)).toBeVisible()

    await page.click(closeTrigger)
    await expect(page.locator(content)).toBeHidden()
  })

  test("should close popover on escape", async ({ page }) => {
    await page.click(trigger(1))
    await expect(page.locator(content)).toBeVisible()

    await page.keyboard.press("Escape")
    await expect(page.locator(content)).toBeHidden()
  })

  test("should open popover with Enter key", async ({ page }) => {
    await page.locator(trigger(2)).focus()
    await page.keyboard.press("Enter")
    await expect(page.locator(content)).toBeVisible()
    await expect(page.locator(content)).toContainText("Budget 2024.xlsx")
  })

  test("should open popover with Space key", async ({ page }) => {
    await page.locator(trigger(3)).focus()
    await page.keyboard.press(" ")
    await expect(page.locator(content)).toBeVisible()
    await expect(page.locator(content)).toContainText("Meeting Notes.docx")
  })

  test("should return focus to correct trigger after keyboard navigation", async ({ page }) => {
    // Focus first trigger, tab to second, open with Enter
    await page.locator(trigger(1)).focus()
    await page.keyboard.press("Tab")
    await expect(page.locator(trigger(2))).toBeFocused()

    await page.keyboard.press("Enter")
    await expect(page.locator(content)).toBeVisible()
    await expect(page.locator(content)).toContainText("Budget 2024.xlsx")

    // Close and verify focus returns to trigger 2
    await page.keyboard.press("Escape")
    await expect(page.locator(content)).toBeHidden()
    await expect(page.locator(trigger(2))).toBeFocused()
  })

  test("should scope aria-expanded to the active trigger", async ({ page }) => {
    await page.click(trigger(2))
    await expect(page.locator(content)).toBeVisible()

    await expect(page.locator(trigger(2))).toHaveAttribute("aria-expanded", "true")
    await expect(page.locator(trigger(1))).toHaveAttribute("aria-expanded", "false")
    await expect(page.locator(trigger(3))).toHaveAttribute("aria-expanded", "false")
  })

  test("should set data-current only on the active trigger", async ({ page }) => {
    await page.click(trigger(2))
    await expect(page.locator(content)).toBeVisible()

    await expect(page.locator(trigger(2))).toHaveAttribute("data-current", "")
    await expect(page.locator(trigger(1))).not.toHaveAttribute("data-current")
  })

  test("should tab back to the current trigger after switching", async ({ page }) => {
    const I = new PopoverModel({ locator: page.locator("main") })
    await I.clickTrigger({ value: "5" })
    await I.seeContent()

    await I.clickTrigger({ value: "1" })
    await I.seeInContent("Project Proposal.pdf")

    await page.locator(content).getByRole("button", { name: "Open" }).focus()
    await I.pressKey("Shift+Tab")
    await I.seeTriggerIsFocused({ value: "1" })
  })
})
