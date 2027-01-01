import { DrawerModel } from "@zag-js/testing/playwright"
import { expect, test } from "../../_test"

let I: DrawerModel

test.describe("drawer / controlled", () => {
  test.beforeEach(async ({ page }) => {
    I = new DrawerModel({ page })
    await page.goto("/drawer/controlled")
  })

  test("opens and closes through its owner", async () => {
    await I.clickTrigger()
    await I.seeContent()

    await I.clickCloseTrigger()
    await I.dontSeeContent()
    await I.seeTriggerIsFocused()
  })

  test("a swipe closes it through its owner", async () => {
    await I.clickTrigger()
    await I.seeContent()
    await I.waitForContentAnimations()

    await I.dragGrabber({ y: 450 })
    await I.dontSeeContent()
  })

  test("[open without onOpenChange] springs back after a swipe and ignores Escape", async ({ page, ui }) => {
    await ui.clickButton("Always Open")
    const dialog = page.getByRole("dialog", { name: "Always Open" })
    await ui.waitForAnimations(dialog)
    const resting = await dialog.boundingBox()

    const grabber = page.locator("[data-drawer-grabber]")
    await grabber.hover()
    await page.mouse.down()
    await page.mouse.move(resting!.x + resting!.width / 2, resting!.y + 450, { steps: 10 })
    await page.mouse.up()
    await expect.poll(() => dialog.boundingBox()).toEqual(resting)

    await I.pressKey("Escape")
    await expect(dialog).toBeVisible()
  })
})
