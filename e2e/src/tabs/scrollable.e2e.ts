import { expect, test, type Page } from "../../_test"

const list = (page: Page) => page.locator("[data-tabs-list]")
const tab = (page: Page, name: string) => page.getByRole("tab", { name })

/** Whether the tab sits fully inside the list's visible area, give or take a rounded pixel */
async function seeTabInListView(page: Page, name: string) {
  await expect
    .poll(() =>
      tab(page, name).evaluate((el) => {
        const listRect = el.parentElement!.getBoundingClientRect()
        const rect = el.getBoundingClientRect()
        return rect.left >= listRect.left - 1 && rect.right <= listRect.right + 1
      }),
    )
    .toBe(true)
}

const getListScroll = (page: Page) => list(page).evaluate((el) => el.scrollLeft)

test.describe("tabs / scrollable", () => {
  test.skip(!!process.env.FRAMEWORK && process.env.FRAMEWORK !== "react", "React example")

  test.beforeEach(async ({ page }) => {
    await page.goto("/tabs/scrollable")
  })

  test("the selected tab is in view on load, without scrolling the page", async ({ page }) => {
    await seeTabInListView(page, "Settings")
    expect(await page.evaluate(() => window.scrollY)).toBe(0)
  })

  test("a tab selected from code scrolls into view", async ({ page }) => {
    await seeTabInListView(page, "Settings")

    await page.getByRole("button", { name: "Select Overview" }).click()
    await seeTabInListView(page, "Overview")

    await page.getByRole("button", { name: "Select Settings" }).click()
    await seeTabInListView(page, "Settings")
  })

  test("selecting a tab already in view keeps the scroll", async ({ page }) => {
    await page.getByRole("button", { name: "Select Overview" }).click()
    await seeTabInListView(page, "Overview")
    const scroll = await getListScroll(page)

    await tab(page, "Activity").click()
    await expect(tab(page, "Activity")).toHaveAttribute("aria-selected", "true")
    expect(await getListScroll(page)).toBe(scroll)
  })
})
