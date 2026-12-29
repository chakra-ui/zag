import { CollapsibleModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: CollapsibleModel

test.describe("collapsible / controlled", () => {
  test.beforeEach(async ({ page }) => {
    I = new CollapsibleModel({ page })
    await page.goto("/collapsible/controlled")
  })

  test("follows the parent's state", async ({ ui }) => {
    await I.seeContent()

    await ui.clickButton("Close")
    await I.dontSeeContent()

    await ui.clickButton("Open")
    await I.seeContent()
  })

  test("closing and opening right away leaves it open", async ({ ui }) => {
    await I.seeContent()

    await ui.clickButton("Close")
    await ui.clickButton("Open")
    await ui.waitForAnimations()
    await I.seeContent()
  })
})
