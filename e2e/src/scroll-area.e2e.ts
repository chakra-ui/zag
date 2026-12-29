import { ScrollAreaModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../_test"

const viewport = (page: Page) => page.locator("[data-scroll-area-viewport]")
const scrollbar = (page: Page) => page.locator("[data-scroll-area-scrollbar][data-orientation=vertical]")
const thumb = (page: Page) => page.locator("[data-scroll-area-thumb][data-orientation=vertical]")

/** Presses the vertical thumb and moves it, without releasing */
async function startThumbDrag(page: Page) {
  const box = await thumb(page).boundingBox()
  if (!box) throw new Error("no thumb")
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
  await page.mouse.down()
  await page.mouse.move(box.x + box.width / 2, box.y + 40, { steps: 4 })
}

const seeScrollSnap = (page: Page, value: string) =>
  expect.poll(() => viewport(page).evaluate((el) => el.style.scrollSnapType)).toBe(value)

/** Records whether the scrollbar is ever marked scrolling from now on */
async function watchScrolling(page: Page) {
  await scrollbar(page).evaluate((el) => {
    const w = window as any
    w.__markedScrolling = false
    new MutationObserver(() => {
      if (el.hasAttribute("data-scrolling")) w.__markedScrolling = true
    }).observe(el, { attributes: true })
  })
}

const seeMarkedScrolling = (page: Page, value: boolean) =>
  expect.poll(() => page.evaluate(() => (window as any).__markedScrolling)).toBe(value)

/** Presses the vertical track at a fraction of its height with the right button */
async function rightClickTrackAt(page: Page, fraction: number) {
  const box = await scrollbar(page).boundingBox()
  if (!box) throw new Error("no scrollbar")
  await page.mouse.move(box.x + box.width / 2, box.y + box.height * fraction)
  await page.mouse.down({ button: "right" })
  await page.mouse.up({ button: "right" })
}

/** Wheels over the vertical scrollbar and returns whether the wheel event was prevented */
async function wheelOverScrollbar(page: Page, deltaY: number, opts: { ctrl?: boolean } = {}) {
  await page.evaluate(() => {
    const w = window as any
    w.__wheelPrevented = null
    document.addEventListener("wheel", (e) => (w.__wheelPrevented = e.defaultPrevented), { once: true })
  })
  const box = await scrollbar(page).boundingBox()
  if (!box) throw new Error("no scrollbar")
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
  if (opts.ctrl) await page.keyboard.down("Control")
  await page.mouse.wheel(0, deltaY)
  if (opts.ctrl) await page.keyboard.up("Control")
  await expect.poll(() => page.evaluate(() => (window as any).__wheelPrevented)).not.toBeNull()
  return page.evaluate(() => (window as any).__wheelPrevented as boolean)
}

/** A pointermove with no button pressed, as if the release happened outside the window */
async function moveWithoutButton(page: Page) {
  await page.evaluate(() => {
    document.dispatchEvent(
      new PointerEvent("pointermove", {
        pointerType: "mouse",
        pointerId: 1,
        buttons: 0,
        clientX: 300,
        clientY: 300,
        bubbles: true,
      }),
    )
  })
}

async function scrollTop() {
  return (await I.grabScrollPosition())?.top ?? 0
}

async function scrollLeft() {
  return (await I.grabScrollPosition())?.left ?? 0
}

let I: ScrollAreaModel

test.beforeEach(async ({ page }) => {
  I = new ScrollAreaModel({ page })
})

test("dragging the vertical thumb only marks the vertical axis", async ({ page }) => {
  await page.goto("/scroll-area/basic")
  await startThumbDrag(page)

  await I.seeThumbIsDragging()
  await I.dontSeeThumbIsDragging({ orientation: "horizontal" })
})

test("should hide the scrollbars from assistive technology", async ({ page }) => {
  await page.goto("/scroll-area/basic")
  await I.seeScrollbarsAreHidden()
})

test("should turn off scroll snapping while the thumb is dragged", async ({ page }) => {
  await page.goto("/scroll-area/basic")
  await viewport(page).evaluate((el) => (el.style.scrollSnapType = "y mandatory"))

  await startThumbDrag(page)
  await seeScrollSnap(page, "none")

  await page.mouse.up()
  await seeScrollSnap(page, "y mandatory")
})

test.describe("content that grows", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/scroll-area/dynamic")
  })

  test("should not report overflow before the content overflows", async () => {
    await I.dontSeeOverflow()
    await I.dontSeeScrollbar()
    await I.dontSeeViewportIsFocusable()
  })

  test("should make a vertical-only area focusable", async ({ ui }) => {
    await ui.clickButton("Add rows")
    await I.seeViewportIsFocusable()
  })

  test("should scroll when wheeling over a scrollbar that appeared later", async ({ ui }) => {
    await ui.clickButton("Add rows")
    await I.wheelScrollbar(100)
    await I.seeIsScrolled()
  })

  test("should keep focus on the viewport when the scrollbar is pressed", async ({ ui }) => {
    await ui.clickButton("Add rows")
    await I.focusViewport()
    await I.clickScrollbarAtPercent(98)
    await I.seeViewportIsFocused()
  })

  test("should mark scrolling when the user scrolls", async ({ ui }) => {
    await ui.clickButton("Add rows")
    await I.wheelViewport({ deltaY: 100 })
    await I.seeIsScrolling()
  })

  test("should not mark scrolling for a scroll made in code", async ({ page, ui }) => {
    await ui.clickButton("Add rows")
    await page.mouse.move(5, 700)
    await watchScrolling(page)
    await ui.clickButton("Scroll to bottom")
    await I.seeIsScrolled()
    await seeMarkedScrolling(page, false)
  })
})

test.describe("scrolling state", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/scroll-area/basic")
  })

  test("should only mark the axis being scrolled", async () => {
    await I.wheelViewport({ deltaY: 100 })
    await I.seeIsScrolling()
    await I.dontSeeIsScrolling({ orientation: "horizontal" })
  })

  test("should clear the scrolling mark once scrolling stops", async () => {
    await I.wheelViewport({ deltaY: 100 })
    await I.seeIsScrolling()
    await I.dontSeeIsScrolling()
  })
})

test.describe("overflow", () => {
  test("should clear overflow once the content stops overflowing", async ({ page, ui }) => {
    await page.goto("/scroll-area/dynamic")
    await ui.clickButton("Add rows")
    await I.seeOverflow()

    await ui.clickButton("Remove rows")
    await I.dontSeeOverflow()
    await I.dontSeeScrollbar()
    await I.dontSeeViewportIsFocusable()
  })

  test("should mark the edges the content is scrolled to", async ({ page, ui }) => {
    await page.goto("/scroll-area/basic")
    await I.seeIsAtEdge("top")
    await I.dontSeeIsAtEdge("bottom")

    await ui.clickButton("Scroll to bottom")
    await I.seeIsAtEdge("bottom")
    await I.dontSeeIsAtEdge("top")
  })

  test("should size the thumb to the visible share of the content", async ({ page }) => {
    await page.goto("/scroll-area/basic")
    const expected = await page.evaluate(() => {
      const vp = document.querySelector<HTMLElement>("[data-scroll-area-viewport]")!
      const track = document.querySelector<HTMLElement>("[data-scroll-area-scrollbar][data-orientation=vertical]")!
      return Math.max(16, track.clientHeight * (vp.clientHeight / vp.scrollHeight))
    })
    const box = await thumb(page).boundingBox()
    expect(Math.abs(box!.height - expected)).toBeLessThan(2)
  })
})

test.describe("track", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/scroll-area/basic")
  })

  test("should jump to where the track is pressed", async () => {
    await I.clickScrollbarAtPercent(80)
    const max = (await I.grabScrollPosition())?.maxTop ?? 0
    await expect.poll(scrollTop).toBeGreaterThan(max * 0.6)

    await I.clickScrollbarAtPercent(5)
    await expect.poll(scrollTop).toBeLessThan(max * 0.2)
  })

  test("should ignore a press with another mouse button", async ({ page }) => {
    await rightClickTrackAt(page, 0.8)
    expect(await scrollTop()).toBe(0)
  })

  test("should mark scrolling when the track is pressed", async () => {
    await I.clickScrollbarAtPercent(80)
    await I.seeIsScrolling()
  })
})

test.describe("wheel over the scrollbar", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/scroll-area/basic")
  })

  test("should scroll the viewport and keep the page still", async ({ page }) => {
    expect(await wheelOverScrollbar(page, 100)).toBe(true)
    await I.seeIsScrolled()
  })

  test("should let the page scroll once the viewport is at its edge", async ({ page }) => {
    expect(await wheelOverScrollbar(page, -100)).toBe(false)
    expect(await scrollTop()).toBe(0)
  })

  test("should leave a pinch-zoom gesture alone", async ({ page }) => {
    expect(await wheelOverScrollbar(page, 100, { ctrl: true })).toBe(false)
    expect(await scrollTop()).toBe(0)
  })
})

test.describe("thumb", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/scroll-area/basic")
  })

  test("should scroll horizontally when the thumb is dragged", async () => {
    await I.dragThumb({ x: 60 }, { orientation: "horizontal" })
    await expect.poll(scrollLeft).toBeGreaterThan(0)
  })

  test("should scroll horizontally in right-to-left layouts", async ({ controls }) => {
    await controls.select("dir", "rtl")
    await I.dragThumb({ x: -60 }, { orientation: "horizontal" })
    await expect.poll(scrollLeft).toBeLessThan(0)
  })

  test("should scroll from the start when wheeling over the scrollbar in right-to-left layouts", async ({
    page,
    controls,
  }) => {
    await controls.select("dir", "rtl")
    await page.locator("[data-scroll-area-thumb][data-orientation=horizontal]").hover()

    await page.mouse.wheel(-60, 0)
    await expect.poll(scrollLeft).toBe(-60)

    await page.mouse.wheel(60, 0)
    await expect.poll(scrollLeft).toBe(0)
  })

  test("should end the drag when the release was missed", async ({ page }) => {
    await startThumbDrag(page)
    await I.seeThumbIsDragging()

    await moveWithoutButton(page)
    await I.dontSeeThumbIsDragging()
  })
})
