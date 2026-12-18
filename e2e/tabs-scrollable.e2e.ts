import { expect, test } from "./_test"
import { TabsModel } from "./models/tabs.model"

let I: TabsModel

test.describe("tabs / scrollable", () => {
  test.beforeEach(async ({ page }) => {
    I = new TabsModel(page)
    await page.goto("/tabs/scrollable")
  })

  test("the selected tab is in view on load, without scrolling the page", async ({ page }) => {
    await I.seeTabInListView("Settings")
    expect(await page.evaluate(() => window.scrollY)).toBe(0)
  })

  test("a tab selected from code scrolls into view", async ({ page }) => {
    await I.seeTabInListView("Settings")

    await page.getByRole("button", { name: "Select Overview" }).click()
    await I.seeTabInListView("Overview")

    await page.getByRole("button", { name: "Select Settings" }).click()
    await I.seeTabInListView("Settings")
  })

  test("the indicator stays on the selected tab as the list scrolls", async () => {
    await I.seeTabInListView("Settings")
    await I.seeIndicatorOnTab("Settings")

    await I.scrollList(0)
    await I.seeIndicatorOnTab("Settings")
  })

  test("selecting a tab already in view keeps the scroll", async ({ page }) => {
    await page.getByRole("button", { name: "Select Overview" }).click()
    await I.seeTabInListView("Overview")
    const scroll = await I.grabListScroll()

    await I.clickTabByName("Activity")
    await I.seeTabIsSelectedByName("Activity")
    expect(await I.grabListScroll()).toBe(scroll)
  })
})
