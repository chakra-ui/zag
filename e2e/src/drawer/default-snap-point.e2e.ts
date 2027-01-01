import { DrawerModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: DrawerModel

test.describe("drawer / default snap point", () => {
  test.beforeEach(async ({ page }) => {
    I = new DrawerModel({ page })
    await page.goto("/drawer/active-snap-point")
  })

  test("opens there again after closing at another snap point", async () => {
    await I.clickTrigger()
    await I.seeSnapPoint("20rem")

    await I.clickGrabber()
    await I.seeSnapPoint("1")

    await I.pressKey("Escape")
    await I.dontSeeContent()

    await I.clickTrigger()
    await I.seeSnapPoint("20rem")
  })
})
