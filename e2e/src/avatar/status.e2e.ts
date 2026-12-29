import { AvatarModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"
import { gotoWithImages } from "./_utils"

let I: AvatarModel

/** The example's status text and the root's `data-status` */
async function seeStatus(page: Page, status: "loading" | "loaded" | "error") {
  await expect(page.getByRole("status", { name: "Load status" })).toHaveText(status)
  await I.seeStatus(status)
}

/** The latest statuses reported by `onStatusChange` */
const seeLatestStatusReports = (page: Page, ...statuses: string[]) =>
  expect(page.getByRole("status", { name: "Status reports" })).toHaveText(new RegExp(`${statuses.join(",")}$`))

test.describe("avatar load status", () => {
  test.beforeEach(async ({ page }) => {
    I = new AvatarModel({ page })
  })

  test("should show the image once it loads", async ({ page }) => {
    await gotoWithImages(page, "/avatar/status")
    await seeStatus(page, "loaded")
    await I.seeImage()
  })

  test("should show the fallback while the image loads", async ({ page }) => {
    await gotoWithImages(page, "/avatar/status", ["women/44"])
    await seeStatus(page, "loading")
    await I.seeFallback()
  })

  test("should show the fallback when the image fails", async ({ page, ui }) => {
    await gotoWithImages(page, "/avatar/status")
    await seeStatus(page, "loaded")
    await ui.clickButton("Broken image")
    await seeStatus(page, "error")
    await I.seeFallback()
  })

  test("should go back to loading when the source changes", async ({ page, ui }) => {
    await gotoWithImages(page, "/avatar/status", ["men/32"])
    await seeStatus(page, "loaded")
    await ui.clickButton("Next image")
    await seeStatus(page, "loading")
    await I.seeFallback()
  })

  test("should track a source change after the image is remounted", async ({ page, ui }) => {
    await gotoWithImages(page, "/avatar/status", ["men/32"])
    await seeStatus(page, "loaded")

    // the old observer watched the first <img>, which is now gone
    await ui.clickButton("Toggle image")
    await ui.clickButton("Toggle image")
    await seeStatus(page, "loaded")

    await ui.clickButton("Next image")
    await seeStatus(page, "loading")
    await I.seeFallback()
  })

  test("should show the fallback when the image is removed", async ({ page, ui }) => {
    await gotoWithImages(page, "/avatar/status")
    await seeStatus(page, "loaded")
    await ui.clickButton("Toggle image")
    await seeStatus(page, "error")
    await I.seeFallback()
  })

  test("should show the fallback when a wrapped image is removed", async ({ page, ui }) => {
    await gotoWithImages(page, "/avatar/status")
    await ui.clickButton("Wrap in picture")
    await seeStatus(page, "loaded")
    await I.seeImage()

    // the <picture> is removed, not the <img> itself
    await ui.clickButton("Toggle image")
    await seeStatus(page, "error")
    await I.seeFallback()
  })

  test("should load an image added after the first one was removed", async ({ page, ui }) => {
    await gotoWithImages(page, "/avatar/status")
    await ui.clickButton("Toggle image")
    await seeStatus(page, "error")
    await ui.clickButton("Toggle image")
    await seeStatus(page, "loaded")
    await I.seeImage()
  })

  test("should report loading, then the result, when the source changes", async ({ page, ui }) => {
    await gotoWithImages(page, "/avatar/status")
    await seeStatus(page, "loaded")
    await ui.clickButton("Broken image")
    await seeStatus(page, "error")
    await seeLatestStatusReports(page, "loading", "error")

    await ui.clickButton("Next image")
    await seeStatus(page, "loaded")
    await seeLatestStatusReports(page, "loading", "loaded")
  })
})
