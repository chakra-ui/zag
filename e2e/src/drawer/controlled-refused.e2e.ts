import { DrawerModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"

const allowChanges = (page: Page) => page.getByRole("checkbox", { name: "Refuse changes" }).uncheck()

const seeAsked = (page: Page, text: string) => expect(page.getByLabel("Asked")).toHaveText(text)

let I: DrawerModel

test.describe("drawer / controlled refused", () => {
  test.beforeEach(async ({ page }) => {
    I = new DrawerModel({ page })
    await page.goto("/drawer/controlled-refused")
  })

  test("a refused swipe to open closes it again", async ({ page }) => {
    await I.dragSwipeArea({ y: -450 })

    await seeAsked(page, "open: swipe")
    await I.dontSeeContent()
    await I.dontSeeBackdrop()
  })

  test("a swipe opens it once its owner allows it", async ({ page }) => {
    await I.dragSwipeArea({ y: -450 })
    await I.dontSeeContent()

    await allowChanges(page)
    await I.dragSwipeArea({ y: -450 })

    await seeAsked(page, "open: swipe, open: swipe")
    await I.seeContent()
    await I.seeFocusInside()
  })

  test("a refused swipe to close springs back", async ({ page, ui }) => {
    await ui.clickButton("Open from the owner")
    const dialog = page.getByRole("dialog")
    await I.waitForContentAnimations()
    const resting = await dialog.boundingBox()

    await I.dragGrabber({ y: 450 })

    await seeAsked(page, "close: swipe")
    await expect.poll(() => dialog.boundingBox()).toEqual(resting)
  })
})
