import { TocModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../_test"
import { part } from "../_utils"

const heading = (page: Page, id: string) => page.locator(`[id="${id}"]`)
const nav = (page: Page) => page.locator(part("toc", "nav"))

const itemValues = (page: Page) =>
  page.locator(part("toc", "item")).evaluateAll((els) => els.map((el) => (el as HTMLElement).dataset.value!))

// The nearest scrolling ancestor of the first heading
async function scrollContainer(page: Page) {
  // some frameworks render after load, so wait for the items before reading them
  await expect(page.locator(part("toc", "item")).first()).toBeAttached()
  const [firstValue] = await itemValues(page)
  return heading(page, firstValue).evaluateHandle((heading) => {
    let el = heading.parentElement!
    while (el.scrollHeight <= el.clientHeight) el = el.parentElement!
    return el
  })
}

// Scrolls so the heading sits `offset` pixels below the top of the view
async function scrollHeadingTo(page: Page, id: string, offset: number) {
  const container = await scrollContainer(page)
  await container.evaluate(
    (el, { id, offset }) => {
      const heading = document.getElementById(id)!
      el.scrollTop += heading.getBoundingClientRect().top - el.getBoundingClientRect().top - offset
    },
    { id, offset },
  )
}

async function scrollHeadingToRatio(page: Page, id: string, ratio: number) {
  const container = await scrollContainer(page)
  const height = await container.evaluate((el) => el.clientHeight)
  await scrollHeadingTo(page, id, height * ratio)
}

// Scrolls just past the heading, so no heading is left in the observed band
const jumpIntoSection = (page: Page, id: string) => scrollHeadingTo(page, id, -40)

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

async function seeHeadingNearTop(page: Page, id: string) {
  const container = await scrollContainer(page)
  const offset = () =>
    container.evaluate((el, id) => {
      const heading = document.getElementById(id)!
      return heading.getBoundingClientRect().top - el.getBoundingClientRect().top
    }, id)
  await expect.poll(offset).toBeLessThan(40)
}

let I: TocModel

test.describe("toc", () => {
  test.beforeEach(async ({ page }) => {
    I = new TocModel({ page })
    await page.goto("/toc/indicator")
  })

  test("marks every visible heading as active when multiple", async ({ controls }) => {
    await controls.bool("multiple", true)
    await expect.poll(async () => (await I.grabActiveItems()).length).toBeGreaterThan(1)
  })

  test.describe("single", () => {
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
})

test.describe("toc / long sections", () => {
  test.beforeEach(async ({ page }) => {
    I = new TocModel({ page })
    await page.goto("/toc/long-sections")
  })

  test("activates the section the reader jumps into", async ({ page }) => {
    await jumpIntoSection(page, "introduction")
    await jumpIntoSection(page, "getting-started")
    await jumpIntoSection(page, "installation")
    await I.seeNumberOfActiveItems(1)
    await I.seeItemIsActive("Installation")
  })
})

test.describe("toc / nav inside scroll container", () => {
  test.beforeEach(async ({ page }) => {
    I = new TocModel({ page })
    await page.goto("/toc/nested-nav")
  })

  test("clicking a link scrolls all the way to its heading", async ({ page }) => {
    await I.clickLink("Usage")
    await seeHeadingNearTop(page, "usage")
  })

  test("keeps the active item visible by scrolling only the nav", async ({ page }) => {
    await scrollToEnd(page)
    await I.seeActiveItemIsInViewport()
    await expect.poll(() => nav(page).evaluate((el) => el.scrollTop)).toBeGreaterThan(0)
  })
})

test.describe("toc / scroll element", () => {
  test.beforeEach(async ({ page }) => {
    I = new TocModel({ page })
    await page.goto("/toc/scroll-element")
  })

  test("follows a rootMargin change", async ({ page, controls }) => {
    await controls.bool("multiple", true)
    await scrollHeadingToRatio(page, "installation", 0.8)
    await I.seeItemIsActive("Getting Started")
    await I.dontSeeItemIsActive("Installation")
    await controls.select("rootMargin", "0px")
    await I.seeItemIsActive("Installation")
  })
})

test.describe("toc / content mounts after the toc", () => {
  test.beforeEach(async ({ page }) => {
    I = new TocModel({ page })
    await page.goto("/toc/late-content")
  })

  test("tracks headings that mount after the toc", async ({ page }) => {
    await heading(page, "installation").waitFor()
    await scrollHeadingTo(page, "installation", 40)
    await I.seeItemIsActive("Installation")
  })
})
