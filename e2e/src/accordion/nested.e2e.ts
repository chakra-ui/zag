import { AccordionModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: AccordionModel

test.describe("accordion / nested", () => {
  test.beforeEach(async ({ page }) => {
    // The outer accordion: the inner ones have no FAQ
    I = new AccordionModel({ page, text: "FAQ" })
    await page.goto("/accordion/nested")
    await I.clickTrigger("Getting started")
    await I.seeContent("Getting started")
  })

  test("opening an inner item keeps the outer one open", async () => {
    await I.clickTrigger("Installation")
    await I.seeContent("Installation")
    await I.seeContent("Getting started")
  })

  test("Tab moves from an open trigger into its panel", async () => {
    await I.focusTrigger("Getting started")
    await I.pressKey("Tab")
    await I.seeTriggerIsFocused("Installation")
  })
})
