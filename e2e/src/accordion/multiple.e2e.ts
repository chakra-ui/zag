import { AccordionModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: AccordionModel

test.describe("accordion / multiple", () => {
  test.beforeEach(async ({ page, controls }) => {
    I = new AccordionModel({ page })
    await I.page.goto("/accordion/basic")
    await controls.bool("multiple")
  })

  test("opening another item keeps the previous one open", async () => {
    await I.clickTrigger("Home")
    await I.clickTrigger("About")
    await I.seeContent("Home")
    await I.seeContent("About")
  })

  test("opens several items from the keyboard", async () => {
    await I.focusTrigger("Home")
    await I.pressKey("Enter")
    await I.pressKey("Tab")
    await I.pressKey("Enter")
    await I.seeContent("Home")
    await I.seeContent("About")
  })
})
