import { DrawerModel } from "@zag-js/testing/playwright"
import { expect, test } from "../../_test"
import { mouseSwipe } from "../../_utils"

let I: DrawerModel

test.describe("drawer / indent effect", () => {
  test.beforeEach(async ({ page }) => {
    I = new DrawerModel({ page })
    await page.goto("/drawer/indent-effect")
  })

  test("should orchestrate indent/effect visual state during swipe", async ({ page, ui }) => {
    const indent = page.getByTestId("drawer-indent")
    const indentBackground = page.getByTestId("drawer-indent-background")

    const getVar = async (name: string) => {
      return indent.evaluate((el, varName) => getComputedStyle(el).getPropertyValue(varName).trim(), name)
    }

    const getIndentTransform = async () => indent.evaluate((el) => getComputedStyle(el).transform)

    await expect(indent).toHaveAttribute("data-inactive", "")
    await expect(indentBackground).toHaveAttribute("data-inactive", "")
    expect(Number.parseFloat(await getVar("--drawer-swipe-progress"))).toBe(0)

    await I.clickTrigger()
    await I.seeContent()
    await ui.waitForAnimations(page.locator("[data-drawer-content]"))

    await expect(indent).toHaveAttribute("data-active", "")
    await expect(indentBackground).toHaveAttribute("data-active", "")

    const restingProgress = Number.parseFloat(await getVar("--drawer-swipe-progress"))
    const restingTransform = await getIndentTransform()
    const frontmostHeight = await getVar("--drawer-frontmost-height")

    expect(restingProgress).toBe(0)
    expect(frontmostHeight.endsWith("px")).toBe(true)
    expect(Number.parseFloat(frontmostHeight)).toBeGreaterThan(0)

    await mouseSwipe(page, page.locator("[data-drawer-grabber]"), "down", 120, 300, false)

    const swipingProgress = Number.parseFloat(await getVar("--drawer-swipe-progress"))
    const swipingTransform = await getIndentTransform()

    expect(swipingProgress).toBeGreaterThan(0)
    expect(swipingTransform).not.toBe(restingTransform)

    await page.mouse.up()
    await ui.waitForAnimations(page.locator("[data-drawer-content]"))

    expect(Number.parseFloat(await getVar("--drawer-swipe-progress"))).toBe(0)
    expect(await getIndentTransform()).not.toBe(swipingTransform)

    await I.pressKey("Escape")
    await I.dontSeeContent()

    await expect(indent).toHaveAttribute("data-inactive", "")
    await expect(indentBackground).toHaveAttribute("data-inactive", "")
    expect(Number.parseFloat(await getVar("--drawer-swipe-progress"))).toBe(0)
  })
})
