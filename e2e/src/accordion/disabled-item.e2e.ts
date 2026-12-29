import { AccordionModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: AccordionModel

test.describe("accordion / disabled item", () => {
  test.beforeEach(async ({ page }) => {
    I = new AccordionModel({ page })
    await I.page.goto("/accordion/disabled-item")
  })

  test("can't be opened", async () => {
    await I.seeTriggerIsDisabled("Billing")
    await I.clickTrigger("Billing", { force: true })
    await I.dontSeeContent("Billing")
  })

  test("is skipped by Tab", async () => {
    await I.focusTrigger("Notifications")
    await I.pressKey("Tab")
    await I.seeTriggerIsFocused("Security")
  })
})
