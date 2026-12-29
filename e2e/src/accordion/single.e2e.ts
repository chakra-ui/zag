import { AccordionModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: AccordionModel

test.describe("accordion / single", () => {
  test.beforeEach(async ({ page }) => {
    I = new AccordionModel({ page })
    await page.goto("/accordion/basic")
  })

  test("should have no accessibility violations", async () => {
    await I.checkAccessibility()
  })

  test("clicking a trigger opens its content", async () => {
    await I.clickTrigger("Home")
    await I.seeContent("Home")
  })

  test("a click opens an item without its trigger having focus", async ({ page }) => {
    await page.getByRole("button", { name: "Home" }).dispatchEvent("click")
    await I.seeContent("Home")
  })

  test("clicking an open trigger closes its content", async () => {
    await I.clickTrigger("Home")
    await I.clickTrigger("Home")
    await I.dontSeeContent("Home")
  })

  test("[collapsible=false] clicking an open trigger keeps it open", async ({ controls }) => {
    await controls.bool("collapsible", false)
    await I.clickTrigger("Home")
    await I.clickTrigger("Home")
    await I.seeContent("Home")
  })

  test("opening another item closes the previous one", async () => {
    await I.clickTrigger("Home")
    await I.clickTrigger("About")
    await I.seeContent("About")
    await I.dontSeeContent("Home")
  })

  test("Enter and Space toggle the focused item", async () => {
    await I.focusTrigger("Home")
    await I.pressKey("Enter")
    await I.seeContent("Home")
    await I.pressKey(" ")
    await I.dontSeeContent("Home")
  })

  test("Tab moves focus to the next trigger", async () => {
    await I.focusTrigger("Home")
    await I.pressKey("Tab")
    await I.seeTriggerIsFocused("About")
  })
})
