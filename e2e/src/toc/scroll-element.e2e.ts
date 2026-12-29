import { TocModel } from "@zag-js/testing/playwright"
import { test, type Page } from "../../_test"
import { scrollContainer, scrollHeadingTo } from "./_utils"

async function scrollHeadingToRatio(page: Page, id: string, ratio: number) {
  const container = await scrollContainer(page)
  const height = await container.evaluate((el) => el.clientHeight)
  await scrollHeadingTo(page, id, height * ratio)
}

let I: TocModel

test.describe("toc / scroll element", () => {
  test.beforeEach(async ({ page }) => {
    I = new TocModel({ page })
    await page.goto("/toc/scroll-element")
  })

  test("follows a rootMargin change", async ({ page, controls }) => {
    await controls.bool("multiple", true)
    await scrollHeadingToRatio(page, "installation", 0.8)
    await I.seeItemIsActive("Getting Started")
    await I.dontSeeItemIsActive("Installation")
    await controls.select("rootMargin", "0px")
    await I.seeItemIsActive("Installation")
  })
})
