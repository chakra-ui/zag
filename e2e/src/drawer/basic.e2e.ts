import { DrawerModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"
import type { Ui } from "../../_ui"
import { mouseSwipe, touchPointerSwipe, touchSwipe } from "../../_utils"

const content = (page: Page) => page.locator("[data-drawer-content]")
const grabber = (page: Page) => page.locator("[data-drawer-grabber]")
const scrollable = (page: Page) => page.getByTestId("scrollable")
const noDragArea = (page: Page) => page.locator("[data-no-drag]")

/** How much of the content shows: its height less the swipe translation */
async function grabVisibleHeight(page: Page) {
  if (!(await content(page).isVisible())) return 0
  return content(page).evaluate((el) => {
    const translate = parseFloat(getComputedStyle(el).getPropertyValue("--drawer-translate"))
    return el.clientHeight - (isNaN(translate) ? 0 : translate)
  })
}

const scrollList = (page: Page, distance: number) =>
  scrollable(page).evaluate((el, dist) => {
    el.scrollTop += dist
  }, distance)

const grabListScrollTop = (page: Page) => scrollable(page).evaluate((el) => el.scrollTop)

/** Drags down from the grabber, with the first move landing on the scrollable list */
async function dragGrabberOverList(page: Page, distance: number) {
  const grabberBox = await grabber(page).boundingBox()
  const list = await scrollable(page).boundingBox()
  if (!grabberBox || !list) throw new Error("Could not determine the grabber or list bounding box.")

  const x = grabberBox.x + grabberBox.width / 2
  const y = grabberBox.y + grabberBox.height / 2

  await page.mouse.move(x, y)
  await page.mouse.down()
  await page.mouse.move(x, list.y + 20, { steps: 2 })
  await page.mouse.move(x, y + distance, { steps: 10 })
  await page.mouse.up()
}

/** Selects the content's first text node */
async function selectTitleText(page: Page) {
  await content(page).evaluate((el) => {
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        return node.textContent?.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP
      },
    })
    const textNode = walker.nextNode()
    if (!textNode) throw new Error("Selectable text node not found in drawer content")
    const selection = window.getSelection()
    if (!selection) throw new Error("Window selection unavailable")
    const range = document.createRange()
    range.selectNodeContents(textNode)
    selection.removeAllRanges()
    selection.addRange(range)
  })
}

const hasSelectionInContent = (page: Page) =>
  content(page).evaluate((el) => {
    const selection = window.getSelection()
    if (!selection || selection.rangeCount === 0 || selection.isCollapsed) return false
    return el.contains(selection.getRangeAt(0).commonAncestorContainer)
  })

let I: DrawerModel

/** Opens the drawer and waits for its enter animation */
async function openAndSettle(page: Page, ui: Ui) {
  await I.clickTrigger()
  await I.seeContent()
  await ui.waitForAnimations(content(page))
}

test.describe("drawer", () => {
  test.beforeEach(async ({ page }) => {
    I = new DrawerModel({ page })
    await page.goto("/drawer/basic")
  })

  test("should have no accessibility violations", async () => {
    await I.clickTrigger()
    await I.checkAccessibility({ disableRules: ["scrollable-region-focusable"] })
  })

  test("should open when trigger is clicked", async () => {
    await I.clickTrigger()
    await I.seeContent()
    await I.seeBackdrop()
  })

  test("should close when clicked outside", async ({ page, ui }) => {
    await openAndSettle(page, ui)

    await I.clickOutside()

    await I.dontSeeContent()
    await I.dontSeeBackdrop()
  })

  test("should close on escape", async () => {
    await I.clickTrigger()
    await I.pressKey("Escape")

    await I.dontSeeContent()
    await I.seeTriggerIsFocused()
  })

  test("should close when dragged down past swipeVelocityThreshold", async ({ page, ui }) => {
    await openAndSettle(page, ui)

    await I.dragGrabber({ y: 200, steps: 10 })
    await I.dontSeeContent()
  })

  test("should close when dragged down past closeThreshold", async ({ page, ui }) => {
    await openAndSettle(page, ui)

    const initialHeight = await grabVisibleHeight(page)
    await I.dragGrabber({ y: Math.floor(initialHeight * 0.55) })
    await I.dontSeeContent()
  })

  test("[closeThreshold] should stay open when the drag ends short of it", async ({ page, ui, controls }) => {
    await controls.num("closeThreshold", "0.8")
    // too fast to count as a flick
    await controls.num("swipeVelocityThreshold", "100000")
    await openAndSettle(page, ui)

    const initialHeight = await grabVisibleHeight(page)
    await I.dragGrabber({ y: Math.floor(initialHeight * 0.55) })
    // the content shows while it animates closed, so check once it settles
    await ui.waitForAnimations()
    await I.seeContent()
  })

  test("[swipeVelocityThreshold] should stay open after a flick slower than it", async ({ page, ui, controls }) => {
    await controls.num("swipeVelocityThreshold", "100000")
    await openAndSettle(page, ui)

    await I.dragGrabber({ y: 200, steps: 10 })
    await ui.waitForAnimations()
    await I.seeContent()
  })

  test("should close when dragged from the grabber over a scrolled list", async ({ page, ui }) => {
    await openAndSettle(page, ui)

    await scrollList(page, 200)
    const initialHeight = await grabVisibleHeight(page)

    await dragGrabberOverList(page, Math.floor(initialHeight * 0.55))
    await I.dontSeeContent()
  })

  test("should stay open when dragged down slightly", async ({ page, ui }) => {
    await openAndSettle(page, ui)

    await I.dragGrabber({ y: 100 })
    await I.seeContent()
  })

  test("should stay interactive on touch drag", async ({ page, ui }) => {
    await openAndSettle(page, ui)

    const initialHeight = await grabVisibleHeight(page)

    await touchSwipe(page, grabber(page), "down", 100, 500)
    await ui.waitForAnimations(content(page))

    expect(await grabVisibleHeight(page)).toBeGreaterThanOrEqual(initialHeight - 4)
  })

  test("should stay interactive on touch pointer drag", async ({ page, ui }) => {
    await openAndSettle(page, ui)

    const initialHeight = await grabVisibleHeight(page)

    await touchPointerSwipe(page, grabber(page), "down", 100, 500)
    await ui.waitForAnimations(content(page))

    expect(await grabVisibleHeight(page)).toBeGreaterThanOrEqual(initialHeight - 4)
  })

  test("should no effect when dragged up", async ({ page, ui }) => {
    await openAndSettle(page, ui)

    const initialHeight = await grabVisibleHeight(page)
    await I.dragGrabber({ y: -150 })

    expect(await grabVisibleHeight(page)).toBe(initialHeight)
  })

  test("should allow scrolling within content", async ({ page }) => {
    await I.clickTrigger()
    await I.seeContent()

    expect(await grabListScrollTop(page)).toBe(0)

    await scrollList(page, 200)

    expect(await grabListScrollTop(page)).not.toBe(0)
  })

  test("should not allow dragging from no-drag area", async ({ page, ui }) => {
    await openAndSettle(page, ui)

    const initialHeight = await grabVisibleHeight(page)

    await mouseSwipe(page, noDragArea(page), "down", 100, 500, false)
    await ui.waitForAnimations(content(page))
    expect(initialHeight - (await grabVisibleHeight(page))).toBe(0)

    await page.mouse.up()

    await I.seeContent()
    expect(await grabVisibleHeight(page)).toBe(initialHeight)
  })

  test("should only block drags on the no-drag axis", async ({ page, ui }) => {
    await openAndSettle(page, ui)

    const initialHeight = await grabVisibleHeight(page)

    await noDragArea(page).evaluate((el) => el.setAttribute("data-no-drag", "y"))
    await mouseSwipe(page, noDragArea(page), "down", 100, 500, false)
    await ui.waitForAnimations(content(page))
    expect(await grabVisibleHeight(page)).toBe(initialHeight)
    await page.mouse.up()

    // The blocked drag selects text, which would stop the next drag from starting
    await page.evaluate(() => getSelection()?.removeAllRanges())

    await noDragArea(page).evaluate((el) => el.setAttribute("data-no-drag", "x"))
    await mouseSwipe(page, noDragArea(page), "down", 100, 500, false)
    await ui.waitForAnimations(content(page))
    expect(await grabVisibleHeight(page)).toBeLessThan(initialHeight)
    await page.mouse.up()
  })

  test("should allow selecting text with the mouse", async ({ page, ui }) => {
    await openAndSettle(page, ui)

    const item = page.getByText("Item 3", { exact: true })
    const box = (await item.boundingBox())!
    const y = box.y + box.height / 2

    // Hovering first must not leave text selection disabled
    await page.mouse.move(box.x + box.width + 40, y, { steps: 5 })
    await page.mouse.move(box.x + 1, y)
    await page.mouse.down()
    await page.mouse.move(box.x + box.width - 1, y, { steps: 8 })
    await page.mouse.up()

    expect(await page.evaluate(() => getSelection()?.toString())).toBe("Item 3")
  })

  test("should not start dragging when text is selected in content", async ({ page, ui }) => {
    await openAndSettle(page, ui)

    const initialHeight = await grabVisibleHeight(page)

    await selectTitleText(page)
    expect(await hasSelectionInContent(page)).toBe(true)
    expect((await page.evaluate(() => window.getSelection()?.toString() ?? "")).length).toBeGreaterThan(0)

    await mouseSwipe(page, content(page), "down", 100, 500)
    await ui.waitForAnimations(content(page))

    expect(await grabVisibleHeight(page)).toBe(initialHeight)
  })
})
