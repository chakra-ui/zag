import { AvatarModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"
import { gotoWithImages } from "./_utils"

let I: AvatarModel

test.describe("avatar", () => {
  test.beforeEach(async ({ page }) => {
    I = new AvatarModel({ page })
    await gotoWithImages(page, "/avatar/basic")
  })

  test("should have no accessibility violations", async () => {
    await I.checkAccessibility()
  })
})
