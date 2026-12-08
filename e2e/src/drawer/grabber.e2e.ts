import { DrawerModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: DrawerModel

test.describe("drawer / grabber", () => {
  test.beforeEach(async ({ page, ui }) => {
    I = new DrawerModel({ page })
    await page.goto("/drawer/snap-points")
    await I.clickTrigger()
    await I.seeContent()
    await ui.waitForAnimations(page.locator("[data-drawer-content]"))
  })

  test("is a labelled button when there are snap points to step through", async () => {
    await I.seeGrabberIsButton("Resize drawer")
    await I.seeSnapPoint("20rem")
  })

  test("steps with the arrow keys, Home and End", async () => {
    await I.focusGrabber()
    await I.pressKey("ArrowUp")
    await I.seeSnapPoint("1")
    await I.pressKey("ArrowUp")
    await I.seeSnapPoint("1")
    await I.pressKey("ArrowDown")
    await I.seeSnapPoint("20rem")
    await I.pressKey("End")
    await I.seeSnapPoint("1")
    await I.pressKey("Home")
    await I.seeSnapPoint("20rem")
  })

  test("steps to the next snap point on press, wrapping around", async () => {
    await I.clickGrabber()
    await I.seeSnapPoint("1")
    await I.clickGrabber()
    await I.seeSnapPoint("20rem")
  })
})
