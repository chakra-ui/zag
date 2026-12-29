import { ScrollPickerModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../_test"
import { delayFrames, part } from "../_utils"

let I: ScrollPickerModel

// The example logs each value change with its reason, newest first
const changeLog = (page: Page) => page.locator("pre", { hasText: /\((drag|scroll|keyboard|script)\)/ })

test.beforeEach(async ({ page }) => {
  I = new ScrollPickerModel({ page, label: "Framework" })
  await page.goto("/scroll-picker/basic")
})

test.describe("scroll-picker / accessibility", () => {
  test("has no accessibility violations", async () => {
    await I.checkAccessibility()
  })
})

test.describe("scroll-picker / keyboard", () => {
  test("arrow keys glide to the next enabled item and center it", async () => {
    await I.focusViewport()
    await I.pressKey("ArrowDown")
    await I.seeValueText("Solid")
    await I.seeItemIsCentered("Solid")

    await I.pressKey("ArrowDown")
    await I.seeValueText("Preact")
    await I.seeItemIsCentered("Preact")
  })

  test("Page Down moves a page of enabled items", async ({ page }) => {
    await I.focusViewport()
    await I.pressKey("PageDown")
    await I.seeValueText("Lit")
    await I.seeItemIsCentered("Lit")
    await expect(changeLog(page)).toHaveText("lit (keyboard)")
  })
})

test.describe("scroll-picker / scroll", () => {
  test("a wheel selects the item it stops on", async ({ page }) => {
    await I.wheelViewport({ deltaY: 36 })
    await I.seeValueText("Solid")
    await I.seeItemIsCentered("Solid")
    await expect(changeLog(page)).toHaveText("solid (scroll)")
  })
})

test.describe("scroll-picker / flick", () => {
  test("a flick selects once, for the drag, and rests on that item", async ({ page }) => {
    await I.flick(22)
    // The drag's last scroll can end after the release; this is that late end
    await page.locator(part("scroll-picker", "viewport")).first().dispatchEvent("scrollend")
    await I.seeIsAtRest()

    const value = await I.grabValueText()
    await expect(changeLog(page)).toHaveText(`${value!.toLowerCase()} (drag)`)
    await I.seeItemIsCentered(value!)
  })
})

test.describe("scroll-picker / focus ring", () => {
  test("clicking an item focuses the viewport without a focus ring", async () => {
    await I.clickItem("Solid")
    await I.dontSeeViewportFocusRing()
  })

  test("clicking the label focuses the viewport without a focus ring", async () => {
    await I.clickLabel()
    await I.dontSeeViewportFocusRing()
  })
})

test.describe("scroll-picker / controlled refused", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/scroll-picker/controlled-refused")
  })

  test("a refused key press scrolls back to the kept item", async () => {
    await I.focusViewport()
    await I.pressKey("ArrowDown")

    await I.seeIsAtRest()
    await I.seeItemIsCentered("Vue")
    await I.seeValueText("Vue")
  })

  test("a refused scroll goes back to the kept item", async () => {
    await I.wheelViewport({ deltaY: 36 })

    await I.seeIsAtRest()
    await I.seeItemIsCentered("Vue")
    await I.seeValueText("Vue")
  })

  test("late frames: a pick right after a refused one stays centered", async ({ page }) => {
    await delayFrames(page, 300)

    await I.focusViewport()
    await I.pressKey("ArrowDown")
    await I.clickItem("Solid")

    await I.seeIsAtRest()
    await I.seeItemIsCentered("Solid")
    await I.seeValueText("Solid")
  })

  test("an accepted item stays centered", async () => {
    await I.clickItem("Solid")

    await I.seeIsAtRest()
    await I.seeItemIsCentered("Solid")
    await I.seeValueText("Solid")
  })
})
