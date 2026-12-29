import { AccordionModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: AccordionModel

test.describe("accordion / find in page", () => {
  test.beforeEach(async ({ page }) => {
    I = new AccordionModel({ page })
    await page.goto("/accordion/find-in-page")
  })

  test("closed items stay searchable", async () => {
    await I.seeContentIsSearchable("payment")
  })

  test("a match opens its item", async () => {
    await I.findInPage("payment")
    await I.seeContent("payment")
  })

  test("a match on a disabled item hides it again", async () => {
    await I.findInPage("support")
    await I.seeContentIsSearchable("support")
  })

  test("back-to-back matches open the enabled item and re-hide the disabled one", async () => {
    await I.findInPage("support", "payment")
    await I.seeContent("payment")
    await I.seeContentIsSearchable("support")
  })

  test("following a link into a closed panel opens its item", async ({ page }) => {
    await I.seeContentIsSearchable("payment")
    const contentId = await page.getByRole("button", { name: "payment" }).getAttribute("aria-controls")
    await page.evaluate((id) => {
      window.location.hash = id!
    }, contentId)
    await I.seeContent("payment")
  })

  test("closing a found item makes it searchable again", async () => {
    await I.findInPage("payment")
    await I.seeContent("payment")
    await I.clickTrigger("payment")
    await I.seeContentIsSearchable("payment")
  })
})
