import { CollapsibleModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: CollapsibleModel

test.describe("collapsible / find in page", () => {
  test.beforeEach(async ({ page }) => {
    I = new CollapsibleModel({ page })
    await page.goto("/collapsible/find-in-page")
  })

  test("closed content stays searchable", async () => {
    await I.seeContentIsSearchable()
  })

  test("a match opens the content", async () => {
    await I.seeContentIsSearchable()

    await I.findInPage()
    await I.seeContent()
    await I.seeTriggerIsExpanded()
  })

  test("following a link into the closed content opens it", async ({ page }) => {
    await I.seeContentIsSearchable()

    await page.getByRole("button", { name: "Full changelog" }).evaluate((trigger) => {
      window.location.hash = trigger.getAttribute("aria-controls")!
    })
    await I.seeContent()
  })

  test("closing found content makes it searchable again", async () => {
    await I.seeContentIsSearchable()

    await I.findInPage()
    await I.seeContent()

    await I.clickTrigger()
    await I.seeContentIsSearchable()
  })
})
