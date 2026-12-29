import { expect, type Page, test } from "../../_test"
import { TocModel } from "@zag-js/testing/playwright"
import { heading, itemValues, scrollContainer, scrollHeadingTo } from "./_utils"

async function scrollToTop(page: Page) {
  const container = await scrollContainer(page)
  await container.evaluate((el) => {
    el.scrollTop = 0
  })
}

async function scrollToEnd(page: Page) {
  const container = await scrollContainer(page)
  await container.evaluate((el) => {
    el.scrollTop = el.scrollHeight
  })
}

// Returns the values of the items in the order they became active
async function scrollThroughContent(page: Page, step = 10) {
  const container = await scrollContainer(page)
  return container.evaluate(async (el, step) => {
    const order: string[] = []
    for (let y = 0; y <= el.scrollHeight; y += step) {
      el.scrollTop = y
      await new Promise((resolve) => setTimeout(resolve, 30))
      const value = document.querySelector<HTMLElement>("[data-toc-item][data-active]")?.dataset.value
      if (value && order.at(-1) !== value) order.push(value)
    }
    return order
  }, step)
}

let I: TocModel

test.describe("toc / single", () => {
  test.beforeEach(async ({ page }) => {
    I = new TocModel({ page })
    await page.goto("/toc/indicator")
  })

  test("marks only the topmost visible heading as active", async ({ page }) => {
    await heading(page, "installation").scrollIntoViewIfNeeded()
    await I.seeNumberOfActiveItems(1)
  })

  test("activates every heading in order while scrolling", async ({ page }) => {
    const order = await scrollThroughContent(page)
    expect(order).toEqual(await itemValues(page))
  })

  test("activates the last heading at the end of the page", async ({ page }) => {
    await scrollToEnd(page)
    await I.seeNumberOfActiveItems(1)
    await I.seeItemIsActive("Troubleshooting")
  })

  test("follows the scroll position when navigation is interrupted", async ({ page }) => {
    await I.clickLink("API Reference")
    await scrollToTop(page)
    await I.seeNumberOfActiveItems(1)
    await I.seeItemIsActive("Introduction")
  })

  test("follows the scroll position when navigation stops short of its heading", async ({ page }) => {
    await I.clickLink("Configuration")
    // stop a section early: Installation at the top, Configuration still below it
    await scrollHeadingTo(page, "installation", 40)
    await I.seeNumberOfActiveItems(1)
    await I.seeItemIsActive("Installation")
  })

  test("keeps a clicked item active when it can't scroll to the top", async ({ ui }) => {
    await I.clickLink("API Reference")
    await I.seeLinkIsCurrent("API Reference")
    await ui.wait(500)
    await I.seeNumberOfActiveItems(1)
    await I.seeItemIsActive("API Reference")
  })
})
