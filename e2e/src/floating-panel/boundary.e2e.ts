import { FloatingPanelModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"

let I: FloatingPanelModel

const positioner = (page: Page) => page.locator("[data-floating-panel-positioner]")
const boundary = (page: Page) => page.getByTestId("boundary")

async function rect(page: Page, which: "positioner" | "boundary") {
  const box = await (which === "positioner" ? positioner(page) : boundary(page)).boundingBox()
  if (!box) throw new Error(`${which} has no box`)
  return box
}

/** The panel's offset from its boundary, which should survive scrolling */
async function grabOffsetInBoundary(page: Page) {
  const [panel, area] = await Promise.all([rect(page, "positioner"), rect(page, "boundary")])
  return { top: Math.round(panel.y - area.y), left: Math.round(panel.x - area.x) }
}

async function seeOffsetInBoundary(page: Page, offset: { top: number; left: number }) {
  await expect.poll(() => grabOffsetInBoundary(page)).toEqual(offset)
}

async function seeCenteredInBoundary(page: Page) {
  await expect
    .poll(async () => {
      const [panel, area] = await Promise.all([rect(page, "positioner"), rect(page, "boundary")])
      return {
        top: Math.round(panel.y - area.y) === Math.round((area.height - panel.height) / 2),
        left: Math.round(panel.x - area.x) === Math.round((area.width - panel.width) / 2),
      }
    })
    .toEqual({ top: true, left: true })
}

async function seeContainedInBoundary(page: Page) {
  await expect
    .poll(async () => {
      const [panel, area] = await Promise.all([rect(page, "positioner"), rect(page, "boundary")])
      return panel.y >= area.y - 1 && panel.y + panel.height <= area.y + area.height + 1
    })
    .toBe(true)
}

/** Scrolls by a fraction of the available range, so it never overscrolls */
function scrollBoundaryTo(page: Page, ratio: number) {
  return page.getByTestId("scroller").evaluate((el, r) => {
    el.scrollTop = (el.scrollHeight - el.clientHeight) * r
  }, ratio)
}

test.describe("floating-panel / boundary", () => {
  test.beforeEach(async ({ page }) => {
    I = new FloatingPanelModel({ page })
    await page.goto("/floating-panel/boundary")
    await I.clickTrigger()
    await I.seeContent()
  })

  test("should open centered inside the boundary for both strategies", async ({ page, ui }) => {
    await I.seeStrategy("fixed")
    await seeCenteredInBoundary(page)

    await ui.clickButton("Toggle strategy")
    await I.seeStrategy("absolute")
    await seeCenteredInBoundary(page)
  })

  test("should keep its offset within the boundary while scrolling", async ({ page }) => {
    const offset = await grabOffsetInBoundary(page)

    await scrollBoundaryTo(page, 1)
    await seeOffsetInBoundary(page, offset)

    await scrollBoundaryTo(page, 0.5)
    await seeOffsetInBoundary(page, offset)

    await scrollBoundaryTo(page, 0)
    await seeOffsetInBoundary(page, offset)
  })

  test("[absolute] should keep its offset within the boundary while scrolling", async ({ page, ui }) => {
    await ui.clickButton("Toggle strategy")
    await I.seeStrategy("absolute")
    const offset = await grabOffsetInBoundary(page)

    await scrollBoundaryTo(page, 1)
    await seeOffsetInBoundary(page, offset)

    await scrollBoundaryTo(page, 0)
    await seeOffsetInBoundary(page, offset)
  })

  test("should stay visually inside the boundary after scrolling", async ({ page }) => {
    await scrollBoundaryTo(page, 1)
    await seeContainedInBoundary(page)
  })
})
