import { TocModel } from "@zag-js/testing/playwright"
import { test, type Page } from "../../_test"
import { scrollHeadingTo } from "./_utils"

// Scrolls just past the heading, so no heading is left in the observed band
const jumpIntoSection = (page: Page, id: string) => scrollHeadingTo(page, id, -40)

let I: TocModel

test.describe("toc / long sections", () => {
  test.beforeEach(async ({ page }) => {
    I = new TocModel({ page })
    await page.goto("/toc/long-sections")
  })

  test("activates the section the reader jumps into", async ({ page }) => {
    await jumpIntoSection(page, "introduction")
    await jumpIntoSection(page, "getting-started")
    await jumpIntoSection(page, "installation")
    await I.seeNumberOfActiveItems(1)
    await I.seeItemIsActive("Installation")
  })
})
