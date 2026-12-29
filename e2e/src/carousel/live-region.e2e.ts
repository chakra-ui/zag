import { CarouselModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"
import { part } from "../../_utils"

const viewport = (page: Page) => page.locator(part("carousel", "viewport"))

let I: CarouselModel

test.describe("carousel / live region", () => {
  test("slides are announced only while autoplay is off", async ({ page }) => {
    I = new CarouselModel({ page })
    await page.goto("/carousel/basic")
    await expect(viewport(page)).toHaveAttribute("aria-live", "polite")
    await I.clickAutoplayTrigger()
    await expect(viewport(page)).toHaveAttribute("aria-live", "off")
    await I.clickAutoplayTrigger()
    await expect(viewport(page)).toHaveAttribute("aria-live", "polite")
  })
})
