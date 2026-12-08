import { AccordionModel } from "@zag-js/testing/playwright"
import { expect, test } from "../_test"

let I: AccordionModel

test.describe("accordion", () => {
  test.beforeEach(async ({ page }) => {
    I = new AccordionModel({ page })
  })

  test.describe("single", () => {
    test.beforeEach(async () => {
      await I.page.goto("/accordion/basic")
    })

    test("should have no accessibility violations", async () => {
      await I.checkAccessibility()
    })

    test("clicking a trigger opens its content", async () => {
      await I.clickTrigger("Home")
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

  test.describe("multiple", () => {
    test.beforeEach(async ({ controls }) => {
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

  test.describe("disabled item", () => {
    test.beforeEach(async () => {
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

  test.describe("controlled", () => {
    test.beforeEach(async () => {
      await I.page.goto("/accordion/controlled")
    })

    test("expand all and collapse all update every item", async () => {
      await I.page.getByRole("button", { name: "Expand all" }).click()
      await expect.poll(() => I.grabExpandedItems()).toHaveLength(4)
      await I.page.getByRole("button", { name: "Collapse all" }).click()
      await expect.poll(() => I.grabExpandedItems()).toHaveLength(0)
    })
  })

  test.describe("find in page", () => {
    test.beforeEach(async () => {
      await I.page.goto("/accordion/find-in-page")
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

    test("closing a found item makes it searchable again", async () => {
      await I.findInPage("payment")
      await I.seeContent("payment")
      await I.clickTrigger("payment")
      await I.seeContentIsSearchable("payment")
    })
  })
})
