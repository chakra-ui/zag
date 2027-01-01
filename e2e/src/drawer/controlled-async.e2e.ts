import { DrawerModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: DrawerModel

test.describe("drawer / controlled async", () => {
  test.beforeEach(async ({ page }) => {
    I = new DrawerModel({ page })
    await page.goto("/drawer/controlled-async")
    await I.seeContent()
    await I.waitForContentAnimations()
  })

  test("a swipe closes it once its owner answers", async () => {
    await I.dragGrabber({ y: 450 })

    await I.dontSeeContent()
    await I.dontSeeBackdrop()
  })
})
