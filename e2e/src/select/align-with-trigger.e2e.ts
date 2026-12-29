import type { Locator } from "@playwright/test"
import { expect, test, type Page } from "../../_test"
import { isInViewport } from "../../_utils"

class AlignedSelectModel {
  private root: Locator
  private scopeId: string | null = null

  constructor(
    private page: Page,
    label: string,
  ) {
    this.root = page.locator("[data-select-root]", {
      has: page.locator(`[data-select-label]`, { hasText: label }),
    })
  }

  goto() {
    return this.page.goto("/select/align-item-with-trigger")
  }

  /** Resolve the scope ID from the root element to find portaled children. */
  private async getScopeId() {
    if (!this.scopeId) {
      this.scopeId = await this.root.getAttribute("data-select-root")
    }
    return this.scopeId!
  }

  get trigger() {
    return this.root.locator("[data-select-trigger]")
  }

  get valueText() {
    return this.root.locator("[data-select-value-text]")
  }

  /** Content is portaled — find via scope ID, not DOM parent. */
  get content() {
    return this.page.locator(`[data-select-content="${this.scopeId}"]`)
  }

  get list() {
    return this.page.locator(`[data-select-list="${this.scopeId}"]`)
  }

  get positioner() {
    return this.page.locator(`[data-select-positioner="${this.scopeId}"]`)
  }

  getItem(text: string) {
    return this.content.locator("[data-select-item]", { hasText: text })
  }

  getItemText(text: string) {
    return this.content.locator("[data-select-item-text]", { hasText: text })
  }

  get checkedItemText() {
    return this.content.locator('[data-select-item-text][data-state="checked"]')
  }

  get highlightedItem() {
    return this.content.locator("[data-select-item][data-highlighted]")
  }

  scrollArrow(placement: "top" | "bottom") {
    return this.positioner.locator(`[data-select-scroll-arrow][data-placement="${placement}"]`)
  }

  async clickTrigger() {
    await this.getScopeId()
    await this.trigger.click()
  }

  async seeDropdown() {
    await expect(this.content).toBeVisible()
  }

  async dontSeeDropdown() {
    await expect(this.content).not.toBeVisible()
  }

  async seeAlignedMode() {
    await expect(this.content).toHaveAttribute("data-align-with-trigger", "")
  }

  async seeFallbackMode() {
    const attr = await this.content.getAttribute("data-align-with-trigger")
    expect(attr).toBeNull()
  }

  async seeSelectedItemAligned() {
    const valueBox = await this.valueText.boundingBox()
    const itemBox = await this.checkedItemText.boundingBox()
    expect(valueBox).toBeTruthy()
    expect(itemBox).toBeTruthy()
    expect(Math.abs(valueBox!.x - itemBox!.x)).toBeLessThan(2)
    expect(Math.abs(valueBox!.y - itemBox!.y)).toBeLessThan(2)
  }

  async seeListFits() {
    const overflow = await this.list.evaluate((el) => el.scrollHeight - el.clientHeight)
    expect(overflow).toBe(0)
  }

  async seeListScrolledToEnd() {
    const { top, max } = await this.list.evaluate((el) => ({
      top: el.scrollTop,
      max: el.scrollHeight - el.clientHeight,
    }))
    expect(max).toBeGreaterThan(0)
    expect(Math.abs(max - top)).toBeLessThan(1)
  }

  async waitForAnimations() {
    await this.content.evaluate((el) => Promise.all(el.getAnimations().map((animation) => animation.finished)))
  }

  async seeScrollArrow(placement: "top" | "bottom") {
    await expect(this.scrollArrow(placement)).toHaveAttribute("data-state", "visible")
  }

  async dontSeeScrollArrow(placement: "top" | "bottom") {
    await expect(this.scrollArrow(placement)).toHaveAttribute("data-state", "hidden")
  }

  async seeItemInViewport(text: string) {
    expect(await isInViewport(this.content, this.getItem(text))).toBe(true)
  }
}

test.describe("select / align with trigger", () => {
  test.describe("middle (aligned mode)", () => {
    let I: AlignedSelectModel

    test.beforeEach(async ({ page }) => {
      I = new AlignedSelectModel(page, "Middle")
      await I.goto()
    })

    test("should align selected item text with trigger value text", async () => {
      await I.clickTrigger()
      await I.seeDropdown()
      await I.seeAlignedMode()
      await I.seeSelectedItemAligned()
    })

    test("should select a different item, reopen, and realign", async () => {
      await I.clickTrigger()
      await I.seeDropdown()

      await I.getItem("Cherry").click()
      await I.dontSeeDropdown()
      await expect(I.valueText).toHaveText("Cherry")

      await I.clickTrigger()
      await I.seeDropdown()
      await I.seeAlignedMode()
      await I.seeSelectedItemAligned()
    })

    test("should navigate down with arrow keys", async () => {
      await I.clickTrigger()
      await I.seeDropdown()

      await I.content.press("ArrowDown")
      await expect(I.highlightedItem).toBeVisible()

      await I.content.press("ArrowDown")
      await I.content.press("ArrowDown")
      await expect(I.highlightedItem).toHaveAttribute("data-value", "papaya")
    })

    test("should navigate up with arrow keys", async () => {
      await I.clickTrigger()
      await I.seeDropdown()

      await I.content.press("ArrowUp")
      await expect(I.highlightedItem).toBeVisible()

      await I.content.press("ArrowUp")
      await I.content.press("ArrowUp")
      await expect(I.highlightedItem).toHaveAttribute("data-value", "honeydew")
    })

    test("should close cleanly on escape", async () => {
      await I.clickTrigger()
      await I.seeDropdown()

      await I.content.press("Escape")
      await I.dontSeeDropdown()
    })
  })

  test.describe("styled content (aligned mode)", () => {
    let I: AlignedSelectModel

    test.beforeEach(async ({ page }) => {
      I = new AlignedSelectModel(page, "Middle")
      await I.goto()
    })

    test("should not scroll a list that fits when the content has a border", async ({ page }) => {
      await page.setViewportSize({ width: 1000, height: 1200 })
      await page.addStyleTag({ content: `[data-select-content] { border: 4px solid; }` })

      await I.clickTrigger()
      await I.seeAlignedMode()
      await I.seeListFits()
      await I.seeSelectedItemAligned()
    })

    test("should align an item at the end of a long list when the content has a border", async ({ page }) => {
      await page.setViewportSize({ width: 1000, height: 760 })
      await page.addStyleTag({ content: `[data-select-content] { border: 4px solid; }` })

      await I.clickTrigger()
      await I.getItem("Watermelon").click()
      await I.dontSeeDropdown()

      await I.clickTrigger()
      await I.seeAlignedMode()
      await I.seeListScrolledToEnd()
      await I.seeSelectedItemAligned()
    })

    test("should align an item at the end of a long list when the content has a margin", async ({ page }) => {
      await page.setViewportSize({ width: 1000, height: 760 })
      await page.addStyleTag({ content: `[data-select-content] { margin-block: 9px; }` })

      await I.clickTrigger()
      await I.getItem("Watermelon").click()
      await I.dontSeeDropdown()

      await I.clickTrigger()
      await I.seeAlignedMode()
      await I.seeListScrolledToEnd()
      await I.seeSelectedItemAligned()
    })

    test("should align while the content scales in", async ({ page }) => {
      await page.setViewportSize({ width: 1000, height: 1200 })
      await page.addStyleTag({
        content: `
          @keyframes scale-in { from { scale: 0.8; } }
          [data-select-content] { animation: scale-in 200ms linear; }
        `,
      })

      await I.clickTrigger()
      await I.seeAlignedMode()
      await I.waitForAnimations()
      await I.seeListFits()
      await I.seeSelectedItemAligned()
    })

    test("should align when the popup nearly fills the viewport", async ({ page }) => {
      // Leaves less than 20px of free space around the popup
      await page.setViewportSize({ width: 1000, height: 755 })
      await page.addStyleTag({
        content: `
          [data-select-root] { position: relative; top: -24px; }
          [data-select-content] { border: 4px solid; }
        `,
      })

      await I.clickTrigger()
      await I.seeAlignedMode()
      await I.seeListFits()
      await I.seeSelectedItemAligned()
    })
  })

  test.describe("top edge (constrained aligned)", () => {
    let I: AlignedSelectModel

    test.beforeEach(async ({ page }) => {
      I = new AlignedSelectModel(page, "Top")
      await I.goto()
    })

    test("should open and show selected item near top edge", async () => {
      await I.clickTrigger()
      await I.seeDropdown()
      await I.seeItemInViewport("Pineapple")
    })
  })

  test.describe("bottom edge (fallback mode)", () => {
    let I: AlignedSelectModel

    test.beforeEach(async ({ page }) => {
      I = new AlignedSelectModel(page, "Bottom")
      await I.goto()
    })

    test("should fall back to standard positioning", async () => {
      await I.clickTrigger()
      await I.seeDropdown()
      await I.seeFallbackMode()
    })

    test("should have selected item visible in fallback mode", async () => {
      await I.clickTrigger()
      await I.seeDropdown()
      await I.seeItemInViewport("Watermelon")
    })
  })
})
