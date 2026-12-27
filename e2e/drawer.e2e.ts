import { expect, test } from "./_test"
import { controls } from "./_utils"
import { DrawerModel, NestedDrawerModel } from "./models/drawer.model"

let I: DrawerModel

test.describe("drawer", () => {
  test.beforeEach(async ({ page }) => {
    I = new DrawerModel(page)
    await I.goto()
  })

  test("should have no accessibility violations", async () => {
    await I.clickTrigger()
    await I.checkAccessibility()
  })

  test("should open when trigger is clicked", async () => {
    await I.clickTrigger()
    await I.seeContent()
    await I.seeBackdrop()
  })

  test("should close when clicked outside", async () => {
    await I.clickTrigger()
    await I.seeContent()
    await I.waitForOpenState()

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

  test("should close when dragged down past swipeVelocityThreshold", async () => {
    await I.clickTrigger()
    await I.seeContent()
    await I.waitForOpenState()

    await I.mouseDragGrabber("down", 200, 100)
    await I.dontSeeContent()
  })

  test("should close when dragged down past closeThreshold", async () => {
    await I.clickTrigger()
    await I.seeContent()
    await I.waitForOpenState()

    const initialHeight = await I.getContentVisibleHeight()
    const dragDistance = Math.floor(initialHeight * 0.55)

    await I.mouseDragGrabber("down", dragDistance)
    await I.dontSeeContent()
  })

  test("should close when dragged from the grabber over a scrolled list", async () => {
    await I.clickTrigger()
    await I.seeContent()
    await I.waitForOpenState()

    await I.scrollContent(200)
    const initialHeight = await I.getContentVisibleHeight()

    await I.mouseDragGrabberOverList(Math.floor(initialHeight * 0.55))
    await I.dontSeeContent()
  })

  test("should stay open when dragged down slightly", async () => {
    await I.clickTrigger()
    await I.seeContent()
    await I.waitForOpenState()

    await I.mouseDragGrabber("down", 100)
    await I.seeContent()
  })

  test("should stay interactive on touch drag", async () => {
    await I.clickTrigger()
    await I.seeContent()
    await I.waitForOpenState()

    const initialHeight = await I.getContentVisibleHeight()

    await I.touchDragGrabber("down", 100)
    await I.waitForSnapComplete()

    const finalHeight = await I.getContentVisibleHeight()
    expect(finalHeight).toBeGreaterThanOrEqual(initialHeight - 4)
  })

  test("should stay interactive on touch pointer drag", async () => {
    await I.clickTrigger()
    await I.seeContent()
    await I.waitForOpenState()

    const initialHeight = await I.getContentVisibleHeight()

    await I.touchPointerDragGrabber("down", 100)
    await I.waitForSnapComplete()

    const finalHeight = await I.getContentVisibleHeight()
    expect(finalHeight).toBeGreaterThanOrEqual(initialHeight - 4)
  })

  test("should no effect when dragged up", async () => {
    await I.clickTrigger()
    await I.seeContent()
    await I.waitForOpenState()

    const initialHeight = await I.getContentVisibleHeight()
    await I.mouseDragGrabber("up", 150)

    const newHeight = await I.getContentVisibleHeight()

    expect(newHeight).toBe(initialHeight)
  })

  test("should allow scrolling within content", async () => {
    await I.clickTrigger()
    await I.seeContent()

    const isAtTop = await I.isScrollableAtTop()
    expect(isAtTop).toBe(true)

    await I.scrollContent(200)

    const isStillAtTop = await I.isScrollableAtTop()
    expect(isStillAtTop).toBe(false)
  })

  test("should not allow dragging from no-drag area", async ({ page }) => {
    await I.clickTrigger()
    await I.seeContent()
    await I.waitForOpenState()

    const initialHeight = await I.getContentVisibleHeight()

    await I.dragNoDragArea("down", 100, 500, false)
    await I.waitForSnapComplete()
    const heightAfterNoDragAreaDrag = await I.getContentVisibleHeight()

    expect(initialHeight - heightAfterNoDragAreaDrag).toBe(0)

    await page.mouse.up()

    await I.seeContent()
    const finalHeight = await I.getContentVisibleHeight()
    expect(finalHeight).toBe(initialHeight)
  })

  test("should only block drags on the no-drag axis", async ({ page }) => {
    await I.clickTrigger()
    await I.seeContent()
    await I.waitForOpenState()

    const initialHeight = await I.getContentVisibleHeight()

    await I.setNoDragAxis("y")
    await I.dragNoDragArea("down", 100, 500, false)
    await I.waitForSnapComplete()
    expect(await I.getContentVisibleHeight()).toBe(initialHeight)
    await page.mouse.up()

    // The blocked drag selects text, which would stop the next drag from starting
    await page.evaluate(() => getSelection()?.removeAllRanges())

    await I.setNoDragAxis("x")
    await I.dragNoDragArea("down", 100, 500, false)
    await I.waitForSnapComplete()
    expect(await I.getContentVisibleHeight()).toBeLessThan(initialHeight)
    await page.mouse.up()
  })

  test("should allow selecting text with the mouse", async ({ page }) => {
    await I.clickTrigger()
    await I.seeContent()
    await I.waitForOpenState()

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

  test("should not start dragging when text is selected in content", async () => {
    await I.clickTrigger()
    await I.seeContent()
    await I.waitForOpenState()

    const initialHeight = await I.getContentVisibleHeight()

    await I.selectTitleText()

    const hasSelectionInContent = await I.hasSelectionInContent()
    expect(hasSelectionInContent).toBe(true)

    const selectedText = await I.getSelectedText()
    expect(selectedText.length).toBeGreaterThan(0)

    await I.dragContent("down", 100)
    await I.waitForSnapComplete()

    const finalHeight = await I.getContentVisibleHeight()
    expect(finalHeight).toBe(initialHeight)
  })
})

test.describe("drawer / swipeDirection changed while open", () => {
  test.beforeEach(async ({ page }) => {
    I = new DrawerModel(page)
    await I.goto()
    await I.clickTrigger()
    await I.waitForOpenState()
    await controls(page).select("swipeDirection", "up")
    await I.seeSwipeDirection("up")
    await I.waitForOpenState()
  })

  test("closes when dragged toward the new direction", async () => {
    await I.mouseDragGrabber("up", 500)
    await I.dontSeeContent()
  })

  test("closes when swiped toward the new direction with touch", async () => {
    await I.touchPointerDragGrabber("up", 500)
    await I.dontSeeContent()
  })

  test("stays open when dragged toward the old direction", async () => {
    await I.mouseDragGrabber("down", 500)
    await I.waitForSnapComplete()
    await I.seeOpenState()
  })
})

test.describe("drawer [non-modal]", () => {
  test.beforeEach(async ({ page }) => {
    I = new DrawerModel(page)
    await I.goto("/drawer/non-modal")
  })

  test("should restore focus to the trigger on escape", async () => {
    await I.clickTrigger()
    await I.seeContent()
    await I.pressKey("Escape")
    await I.dontSeeContent()
    await I.seeTriggerIsFocused()
  })

  test("should restore focus to the trigger on close", async ({ page }) => {
    await I.clickTrigger()
    await I.seeContent()
    await page.getByRole("button", { name: "Close" }).click()
    await I.dontSeeContent()
    await I.seeTriggerIsFocused()
  })
})

test.describe("drawer [draggable=false]", () => {
  test.beforeEach(async ({ page }) => {
    I = new DrawerModel(page)
    await I.goto("/drawer/draggable-false")
  })

  test("sheet content should not be draggable", async ({ page }) => {
    await I.clickTrigger()
    await I.seeContent()
    await I.waitForOpenState()

    const initialHeight = await I.getContentVisibleHeight()

    await I.dragContent("down", 100, 500, false)
    const heightAfterContentDrag = await I.getContentVisibleHeight()
    expect(initialHeight - heightAfterContentDrag).toBe(0)

    // Release mouse before starting a new drag gesture
    await page.mouse.up()

    await I.mouseDragGrabber("down", 100, 500, false)
    const heightAfterGrabberDrag = await I.getContentVisibleHeight()
    expect(initialHeight - heightAfterGrabberDrag).toBe(100)
  })
})

test.describe("drawer [snapPoints]", () => {
  test.beforeEach(async ({ page }) => {
    I = new DrawerModel(page)
    await I.goto("/drawer/snap-points")
  })

  test("should snap to defined positions", async () => {
    await I.clickTrigger()
    await I.seeContent()
    await I.waitForOpenState()

    const rem20Px = await I.page.evaluate(() => {
      const rootPx = Number.parseFloat(getComputedStyle(document.documentElement).fontSize)
      return 20 * rootPx
    })

    const initialHeight = await I.getContentVisibleHeight()
    expect(Math.abs(initialHeight - rem20Px)).toBeLessThanOrEqual(4)

    await I.mouseDragGrabber("up", 250)
    await I.waitForSnapComplete()

    let currentHeight = await I.getContentVisibleHeight()
    expect(currentHeight).toBeGreaterThan(initialHeight + 80)

    await I.mouseDragGrabber("down", 250)
    await I.waitForSnapComplete()

    currentHeight = await I.getContentVisibleHeight()
    expect(Math.abs(currentHeight - rem20Px)).toBeLessThanOrEqual(4)
  })
})

test.describe("drawer [snapToSequentialPoints]", () => {
  test.beforeEach(async ({ page }) => {
    I = new DrawerModel(page)
    await I.goto("/drawer/snap-points")
    await controls(page).bool("snapToSequentialPoints", true)
  })

  test("should advance one step on swipe up", async () => {
    await I.clickTrigger()
    await I.seeContent()
    await I.waitForOpenState()

    const initialHeight = await I.getContentVisibleHeight()

    // Swipe up to expand to next snap point
    await I.mouseDragGrabber("up", 100)
    await I.waitForSnapComplete()

    const newHeight = await I.getContentVisibleHeight()
    expect(newHeight).toBeGreaterThan(initialHeight + 50)
  })

  test("should not dismiss on fast swipe down from full height, should snap instead", async () => {
    await I.clickTrigger()
    await I.seeContent()
    await I.waitForOpenState()

    // Sequential mode: 20rem → 1 (full) in one step
    await I.mouseDragGrabber("up", 200)
    await I.waitForSnapComplete()
    await I.waitForOpenState()

    // Swipe down — should snap to lower point, NOT dismiss
    await I.mouseDragGrabber("down", 150)
    await I.waitForSnapComplete()

    // Drawer should still be visible (snapped, not dismissed)
    await I.seeContent()
  })
})

test.describe("drawer / nested", () => {
  let I: NestedDrawerModel

  test.beforeEach(async ({ page }) => {
    I = new NestedDrawerModel(page)
    await I.goto()
  })

  test("drawers behind follow the drag", async () => {
    await I.openStack()
    const top = await I.getTop("Security")

    await I.drag("Advanced", 60, false)
    await expect.poll(() => I.getTop("Security")).toBeGreaterThan(top)

    await I.release()
    await I.seeTop("Security", top)
  })

  test("slides back when released, without replaying the open animation", async () => {
    await I.openStack()
    const top = await I.getTop("Advanced")

    await I.drag("Advanced", 60)
    await I.dontSeeOpenAnimation("Advanced")
    await I.seeTop("Advanced", top)
  })

  test("resizes smoothly to match a drawer opening in front", async () => {
    await I.openAccount()
    await I.openSecurity()
    const from = await I.getHeight("Security")

    const stopRecording = await I.recordHeights("Security")
    await I.openAdvanced()
    const heights = await stopRecording()

    const to = await I.getHeight("Security")
    expect(to).toBeGreaterThan(from)
    expect(heights.filter((height) => height > from && height < to).length).toBeGreaterThan(3)
  })

  test("resizes smoothly to its own height after a flick", async () => {
    await I.openAccount()
    await I.openSecurity()
    const own = await I.getHeight("Security")
    await I.openAdvanced()
    const covered = await I.getHeight("Security")

    const stopRecording = await I.recordHeights("Security")
    await I.flick("Advanced")
    await I.dontSee("Advanced")
    await I.seeUncovered("Security")
    const heights = await stopRecording()

    await I.seeHeight("Security", own)
    expect(heights.filter((height) => height > own && height < covered).length).toBeGreaterThan(3)
  })

  test("drawers behind resize straight to the height of the new front drawer", async () => {
    await I.openAccount()
    await I.openSecurity()
    const security = await I.getFrontmostHeight("Account")
    await I.openAdvanced()
    const advanced = await I.getFrontmostHeight("Account")

    const getHeights = await I.recordFrontmostHeights("Account")
    await I.close("Advanced")
    await I.seeUncovered("Security")
    expect(await getHeights()).toEqual([advanced, security])
  })

  test("grows with its content", async () => {
    await I.openStack()
    const height = await I.getHeight("Advanced")

    await I.growNotes(200)
    await expect.poll(() => I.getHeight("Advanced")).toBeGreaterThan(height)
    expect(await I.getHiddenHeight("Advanced")).toBe(0)
  })

  test("stays marked as nested open while a third drawer opens", async () => {
    await I.openAccount()
    await I.openSecurity()

    const getChanges = await I.recordNestedOpenChanges("Account")
    await I.openAdvanced()
    expect(await getChanges()).toBe(0)
  })

  test("reopens at its own height after closing while resizing", async () => {
    await I.openAccount()
    const height = await I.getHeight("Account")
    await I.openSecurity()

    await I.close("Security")
    await I.close("Account")
    await I.dontSee("Account")
    await I.seeUncovered("Account")

    await I.openAccount()
    await I.seeHeight("Account", height)
  })

  test("settles when reopened before it finished closing", async () => {
    await I.openAccount()
    const height = await I.getHeight("Account")
    await I.openSecurity()

    await I.close("Security")
    await I.close("Account")
    await I.openAccount()
    await I.seeUncovered("Account")
    await I.seeHeight("Account", height)
  })

  test("settles when styles give it another height once uncovered", async () => {
    await I.openAccount()
    await I.openSecurity()
    await I.setUncoveredHeight(260)

    await I.close("Security")
    await I.seeUncovered("Account")
    await I.seeHeight("Account", 212)
  })
})
