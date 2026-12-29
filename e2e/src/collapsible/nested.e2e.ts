import { CollapsibleModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"

let outer: CollapsibleModel
let inner: CollapsibleModel

/** The collapsible whose own trigger has this name */
const collapsible = (page: Page, trigger: string) =>
  page
    .getByRole("button", { name: trigger, exact: true, includeHidden: true })
    .locator("xpath=ancestor::*[@data-collapsible-root][1]")

test.describe("collapsible / nested", () => {
  test.beforeEach(async ({ page }) => {
    outer = new CollapsibleModel({ page, locator: collapsible(page, "Collapsible Depth 1") })
    inner = new CollapsibleModel({ page, locator: collapsible(page, "Sibling 2") })
    await page.goto("/collapsible/nested")
  })

  test("opening an inner one keeps the outer one open and shows it in full", async ({ page, ui }) => {
    await outer.clickTrigger()
    await outer.seeContent()

    await inner.clickTrigger()
    await inner.seeContent()
    await outer.seeContent()

    await ui.waitForAnimations()
    const cut = await page
      .locator("[data-collapsible-content]")
      .first()
      .evaluate((el) => el.scrollHeight - el.clientHeight)
    expect(cut).toBeLessThanOrEqual(1)
  })

  test("closing an inner one keeps the outer one open", async () => {
    await outer.clickTrigger()
    await inner.clickTrigger()
    await inner.seeContent()

    await inner.clickTrigger()
    await inner.dontSeeContent()
    await outer.seeContent()
  })

  test("an inner one is still open when the outer one opens again", async () => {
    await outer.clickTrigger()
    await inner.clickTrigger()
    await inner.seeContent()

    await outer.clickTrigger()
    await outer.dontSeeContent()

    await outer.clickTrigger()
    await inner.seeContent()
  })
})
