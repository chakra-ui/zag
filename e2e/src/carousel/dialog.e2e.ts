import { CarouselModel } from "@zag-js/testing/playwright"
import { expect, test } from "../../_test"

let I: CarouselModel

test.describe("carousel / hidden", () => {
  test("reopening a dialog shows the page it closed on", async ({ page, ui }) => {
    I = new CarouselModel({ page })
    await page.goto("/carousel/dialog")

    await ui.clickButton("View product images")
    await I.clickNextTrigger()
    await I.clickNextTrigger()
    await I.seeItemIsInView(2)

    await I.pressKey("Escape")
    await expect(page.getByRole("dialog")).toBeHidden()

    await ui.clickButton("View product images")
    await I.seeItemIsInView(2)
    await I.dontSeeItemIsInView(0)
  })
})
