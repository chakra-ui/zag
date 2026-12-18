import { TabsModel } from "@zag-js/testing/playwright"
import { expect, test } from "../../_test"

let I: TabsModel

test.describe("tabs / scrollable", () => {
  test.beforeEach(async ({ page }) => {
    I = new TabsModel({ page })
    await page.goto("/tabs/scrollable")
  })

  test("the selected tab is in view on load, without scrolling the page", async ({ page }) => {
    await I.seeTriggerIsInView("Settings")
    expect(await page.evaluate(() => window.scrollY)).toBe(0)
  })

  test("a tab selected from code scrolls into view", async ({ page }) => {
    await I.seeTriggerIsInView("Settings")

    await page.getByRole("button", { name: "Select Overview" }).click()
    await I.seeTriggerIsInView("Overview")

    await page.getByRole("button", { name: "Select Settings" }).click()
    await I.seeTriggerIsInView("Settings")
  })

  test("selecting a tab already in view keeps the scroll", async ({ page }) => {
    await page.getByRole("button", { name: "Select Overview" }).click()
    await I.seeTriggerIsInView("Overview")
    const scroll = await I.grabListScroll()

    await I.clickTrigger("Activity")
    await I.seeTriggerIsSelected("Activity")
    expect(await I.grabListScroll()).toBe(scroll)
  })
})
