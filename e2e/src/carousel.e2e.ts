import { CarouselModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../_test"
import { mouseSwipe, part, type SwipeDirection } from "../_utils"

const viewport = (page: Page) => page.locator(part("carousel", "viewport"))
const item = (page: Page, index: number) => page.locator(`${part("carousel", "item")}[data-index="${index}"]`)

// Presses on the viewport and moves, without releasing
const swipe = (page: Page, direction: SwipeDirection, distance: number, duration: number) =>
  mouseSwipe(page, viewport(page), direction, distance, duration, false)

async function wheel(page: Page, deltaX: number, deltaY = 0) {
  const box = await viewport(page).boundingBox()
  if (!box) throw new Error("Could not determine carousel bounding box.")
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
  await page.mouse.wheel(deltaX, deltaY)
}

// Waits for `scrollend`, or for the scroll position to hold still where it isn't supported
async function waitForScrollSettle(page: Page, timeout = 1500) {
  await viewport(page).evaluate(async (el, timeoutMs) => {
    const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))

    if ("onscrollend" in el) {
      await new Promise<void>((resolve) => {
        const id = window.setTimeout(resolve, timeoutMs)
        const done = () => {
          window.clearTimeout(id)
          resolve()
        }
        el.addEventListener("scrollend", done, { once: true })
      })
      return
    }

    let previous = Number.NaN
    let stableFrames = 0
    const maxFrames = Math.ceil(timeoutMs / 16)
    const orientation = (el as HTMLElement).dataset.orientation
    const axis = orientation === "vertical" ? "y" : "x"

    for (let frame = 0; frame < maxFrames; frame++) {
      await wait(16)
      const current = axis === "x" ? (el as HTMLElement).scrollLeft : (el as HTMLElement).scrollTop
      if (Math.abs(current - previous) < 0.5) {
        stableFrames += 1
        if (stableFrames >= 3) return
      } else {
        stableFrames = 0
      }
      previous = current
    }
  }, timeout)
}

let I: CarouselModel

test.describe("carousel", () => {
  test.beforeEach(async ({ page }) => {
    I = new CarouselModel({ page })
    await page.goto("/carousel/basic")
  })

  test("should have no accessibility violations", async () => {
    await I.checkAccessibility()
  })

  test("renders correctly", async () => {
    await I.seeNumberOfItems(6)
    await I.seeIndicatorIsCurrent(0)
    await I.seeItemIsInView(0)
    await I.seeItemIsInView(1)
    await I.dontSeeItemIsInView(2)
  })

  test("next/prev buttons navigate carousel", async () => {
    await I.seePreviousTriggerIsDisabled()
    await I.clickNextTrigger()
    await I.seeIndicatorIsCurrent(1)
    await I.dontSeePreviousTriggerIsDisabled()
  })

  test.skip("[loop=true] autoplay start/stop", async ({ page, controls }) => {
    await controls.bool("loop", true)
    await page.clock.install()

    await I.clickAutoplayTrigger()
    await I.seeIsPlaying()

    await page.clock.fastForward(5000)
    await I.seeIndicatorIsCurrent(1)

    await I.clickAutoplayTrigger()
    await I.dontSeeIsPlaying()

    await page.clock.fastForward(5000)
    await I.seeIndicatorIsCurrent(1)
  })

  test("[loop=true] autoplay holds while the pointer is over the carousel", async ({ page, controls }) => {
    await controls.bool("loop", true)
    await page.clock.install()

    await I.clickAutoplayTrigger()
    await I.seeIsPlaying()
    await page.mouse.move(0, 0)

    await page.clock.fastForward(4500)
    await I.seeIndicatorIsCurrent(1)

    await viewport(page).hover()
    await page.clock.fastForward(10_000)
    await I.seeIndicatorIsCurrent(1)
    await I.seeIsPlaying()

    await page.mouse.move(0, 0)
    await page.clock.fastForward(4500)
    await I.seeIndicatorIsCurrent(2)
  })

  test("clicking indicator scrolls to correct slide", async () => {
    await I.clickIndicator(2)
    await I.seeIndicatorIsCurrent(2)

    await I.seeItemIsInView(4)
    await I.seeItemIsInView(5)
  })

  test("scroll to a specific index via button", async ({ page }) => {
    await page.getByRole("button", { name: "Scroll to 4" }).click()
    await I.seeItemIsInView(4)
  })

  test("dragging behavior", async () => {
    await I.dragViewport({ x: -400, y: 0 }, { steps: 50 })
    await I.seeItemIsInView(3)
    await I.dontSeeItemIsInView(0)
    await I.dontSeeItemIsInView(1)
  })

  test("tiny drag and release keeps current page", async ({ page, ui }) => {
    await I.seeIndicatorIsCurrent(0)

    await swipe(page, "left", 20, 120)
    await ui.wait(40)
    await expect(viewport(page)).toHaveCSS("scroll-snap-type", "none")

    await ui.mouseup()
    await expect(viewport(page)).toHaveCSS("scroll-snap-type", "none")

    await waitForScrollSettle(page)
    await expect(viewport(page)).toHaveCSS("scroll-snap-type", "x mandatory")

    await I.seeIndicatorIsCurrent(0)
    await I.seeItemIsInView(0)
    await I.seeItemIsInView(1)
  })

  test("slide content and size changes do not interrupt an active drag", async ({ page, ui }) => {
    await swipe(page, "left", 200, 300)
    const position = await viewport(page).evaluate((el) => el.scrollLeft)
    expect(position).toBeGreaterThan(100)

    await item(page, 0).evaluate((el: HTMLElement) => {
      el.appendChild(document.createElement("span"))
      el.style.height = `${el.offsetHeight + 20}px`
    })
    await ui.wait(100)

    await expect.poll(() => viewport(page).evaluate((el) => el.scrollLeft)).toBeCloseTo(position, 0)
    await ui.mouseup()
  })

  test("drag interruption and immediate restart resolves to final drag target", async ({ page, ui }) => {
    // Relative to the page width so the second drag ends nearest the last page
    const width = await viewport(page).evaluate((el) => el.clientWidth)

    await swipe(page, "left", Math.round(width * 0.6), 300)
    await ui.wait(60)
    await ui.mouseup()

    await swipe(page, "left", width, 300)
    await ui.wait(80)
    await ui.mouseup()
    await waitForScrollSettle(page)

    await I.seeIndicatorIsCurrent(2)
    await I.seeItemIsInView(4)
    await I.seeItemIsInView(5)
  })

  test("indicator click during settling wins over drag settle target", async ({ page, ui }) => {
    await swipe(page, "left", 320, 400)
    await ui.wait(70)
    await ui.mouseup()

    await I.clickIndicator(2)
    await waitForScrollSettle(page)

    await I.seeIndicatorIsCurrent(2)
    await I.seeItemIsInView(4)
    await I.seeItemIsInView(5)
  })

  test("wheel scroll followed by drag updates to the correct final page", async ({ page, ui }) => {
    await wheel(page, 500)
    await waitForScrollSettle(page)
    await I.seeIndicatorIsCurrent(1)

    await swipe(page, "left", 320, 400)
    await ui.wait(80)
    await ui.mouseup()
    await waitForScrollSettle(page)

    await I.seeIndicatorIsCurrent(2)
    await I.seeItemIsInView(4)
    await I.seeItemIsInView(5)
  })

  test("rapid next trigger clicks settle on the last page without desync", async ({ page }) => {
    await I.doubleClickNextTrigger()

    await waitForScrollSettle(page)
    await I.seeIndicatorIsCurrent(2)
    await I.seeItemIsInView(4)
    await I.seeItemIsInView(5)
    await I.seeNextTriggerIsDisabled()
  })

  test("vertical orientation supports wheel, drag, and keyboard page updates", async ({ page, controls, ui }) => {
    await controls.select("orientation", "vertical")
    await I.clickNextTrigger()
    await I.seeIndicatorIsCurrent(1)

    await I.focusIndicator(1)
    await I.pressKey("ArrowDown")
    await I.seeIndicatorIsCurrent(2)
    await I.seeNextTriggerIsDisabled()

    await wheel(page, 0, 500)
    await waitForScrollSettle(page)
    await I.seeIndicatorIsCurrent(2)

    await swipe(page, "down", 320, 400)
    await ui.wait(80)
    await ui.mouseup()
    await waitForScrollSettle(page)
    await I.seeIndicatorIsCurrent(1)
  })

  test("rtl mode keeps trigger, keyboard, and wheel navigation in sync", async ({ page, controls }) => {
    await controls.select("dir", "rtl")

    await I.clickNextTrigger()
    await I.seeIndicatorIsCurrent(1)

    await I.focusIndicator(1)
    await I.pressKey("ArrowLeft")
    await I.seeIndicatorIsCurrent(2)
    await I.seeNextTriggerIsDisabled()

    await wheel(page, -500)
    await waitForScrollSettle(page)
    await I.seeIndicatorIsCurrent(2)

    await I.clickPreviousTrigger()
    await I.seeIndicatorIsCurrent(1)
  })

  test("rtl mode updates the page when wheeling away from the first page", async ({ page, controls }) => {
    await controls.select("dir", "rtl")

    await wheel(page, -400)
    await I.seeIndicatorIsCurrent(1)

    await wheel(page, 400)
    await I.seeIndicatorIsCurrent(0)
  })

  test("loop=false boundary stress keeps page clamped at first and last pages", async ({ page, controls, ui }) => {
    await controls.bool("loop", false)
    await I.seePreviousTriggerIsDisabled()
    await I.seeIndicatorIsCurrent(0)

    await swipe(page, "right", 420, 450)
    await ui.wait(70)
    await ui.mouseup()
    await waitForScrollSettle(page)
    await I.seeIndicatorIsCurrent(0)

    await wheel(page, -500)
    await waitForScrollSettle(page)
    await I.seeIndicatorIsCurrent(0)

    await I.clickNextTrigger()
    await I.clickNextTrigger()
    await waitForScrollSettle(page)
    await I.seeIndicatorIsCurrent(2)
    await I.seeNextTriggerIsDisabled()

    await swipe(page, "left", 420, 450)
    await ui.wait(70)
    await ui.mouseup()
    await waitForScrollSettle(page)
    await I.seeIndicatorIsCurrent(2)

    await wheel(page, 500)
    await waitForScrollSettle(page)
    await I.seeIndicatorIsCurrent(2)
  })

  test("switching orientation while on page 2 keeps page state and navigation coherent", async ({ page, controls }) => {
    await I.clickIndicator(2)
    await I.seeIndicatorIsCurrent(2)
    await waitForScrollSettle(page)

    await controls.select("orientation", "vertical")
    await waitForScrollSettle(page)
    await I.seeIndicatorIsCurrent(2)
    await I.seeNextTriggerIsDisabled()

    await I.clickPreviousTrigger()
    await I.seeIndicatorIsCurrent(1)

    await controls.select("orientation", "horizontal")
    await waitForScrollSettle(page)
    await I.seeIndicatorIsCurrent(1)

    await I.clickNextTrigger()
    await I.seeIndicatorIsCurrent(2)
  })

  test("switching dir while mid-page preserves page and remaps keyboard navigation", async ({ page, controls }) => {
    await I.clickNextTrigger()
    await I.seeIndicatorIsCurrent(1)

    await controls.select("dir", "rtl")
    await waitForScrollSettle(page)
    await I.seeIndicatorIsCurrent(1)

    await I.focusIndicator(1)
    await I.pressKey("ArrowLeft")
    await I.seeIndicatorIsCurrent(2)

    await controls.select("dir", "ltr")
    await waitForScrollSettle(page)
    await I.seeIndicatorIsCurrent(2)

    await I.focusIndicator(2)
    await I.pressKey("ArrowLeft")
    await I.seeIndicatorIsCurrent(1)
  })

  test("changing slidesPerPage at runtime clamps and preserves coherent page state", async ({ page, controls }) => {
    await I.clickIndicator(2)
    await I.seeIndicatorIsCurrent(2)
    await waitForScrollSettle(page)

    await controls.num("slidesPerPage", "3")
    await waitForScrollSettle(page)
    await I.seeIndicatorIsCurrent(1)
    await I.seeItemIsInView(3)
    await I.seeItemIsInView(4)
    await I.seeItemIsInView(5)
    await I.seeNextTriggerIsDisabled()

    await controls.num("slidesPerPage", "1")
    await waitForScrollSettle(page)
    await I.seeIndicatorIsCurrent(1)
    await I.dontSeePreviousTriggerIsDisabled()
    await I.dontSeeNextTriggerIsDisabled()

    await I.clickNextTrigger()
    await I.seeIndicatorIsCurrent(2)
  })

  test("slidesPerMove='auto' advances by slidesPerPage", async ({ page, controls }) => {
    await controls.select("slidesPerMove", "auto")
    await waitForScrollSettle(page)
    await I.seeIndicatorIsCurrent(0)

    await I.clickNextTrigger()
    await waitForScrollSettle(page)
    await I.seeIndicatorIsCurrent(1)
    await I.seeItemIsInView(2)
    await I.seeItemIsInView(3)
    await I.dontSeeItemIsInView(1)
  })

  test("slidesPerMove='1' advances one slide per page transition", async ({ page, controls }) => {
    await controls.select("slidesPerMove", "1")
    await waitForScrollSettle(page)
    await I.seeIndicatorIsCurrent(0)

    await I.clickNextTrigger()
    await waitForScrollSettle(page)
    await I.seeIndicatorIsCurrent(1)
    await I.seeItemIsInView(1)
    await I.seeItemIsInView(2)
    await I.dontSeeItemIsInView(0)

    await I.clickNextTrigger()
    await waitForScrollSettle(page)
    await I.seeIndicatorIsCurrent(2)
    await I.seeItemIsInView(2)
    await I.seeItemIsInView(3)
    await I.dontSeeItemIsInView(1)
  })

  test("slidesPerMove='2' advances two slides per page transition", async ({ page, controls }) => {
    await controls.select("slidesPerMove", "2")
    await waitForScrollSettle(page)
    await I.seeIndicatorIsCurrent(0)

    await I.clickNextTrigger()
    await waitForScrollSettle(page)
    await I.seeIndicatorIsCurrent(1)
    await I.seeItemIsInView(2)
    await I.seeItemIsInView(3)
    await I.dontSeeItemIsInView(1)

    await I.clickNextTrigger()
    await waitForScrollSettle(page)
    await I.seeIndicatorIsCurrent(2)
    await I.seeItemIsInView(4)
    await I.seeItemIsInView(5)
    await I.dontSeeItemIsInView(3)
  })

  test("changing slidesPerMove at runtime while mid-page clamps to valid page and keeps controls in sync", async ({
    page,
    controls,
  }) => {
    await controls.select("slidesPerMove", "1")
    await waitForScrollSettle(page)

    await I.clickIndicator(4)
    await waitForScrollSettle(page)
    await I.seeIndicatorIsCurrent(4)
    await I.seeItemIsInView(4)
    await I.seeItemIsInView(5)

    await controls.select("slidesPerMove", "2")
    await waitForScrollSettle(page)
    await I.seeIndicatorIsCurrent(2)
    await I.seeItemIsInView(4)
    await I.seeItemIsInView(5)
    await I.seeNextTriggerIsDisabled()
  })

  test("click and drag navigation converge to the same page state", async ({ page, ui }) => {
    await I.clickNextTrigger()
    await waitForScrollSettle(page)
    await I.seeIndicatorIsCurrent(1)
    await I.seeItemIsInView(2)
    await I.seeItemIsInView(3)

    await I.clickPreviousTrigger()
    await waitForScrollSettle(page)
    await I.seeIndicatorIsCurrent(0)

    await swipe(page, "left", 320, 450)
    await ui.wait(80)
    await ui.mouseup()
    await waitForScrollSettle(page)
    await I.seeIndicatorIsCurrent(1)
    await I.seeItemIsInView(2)
    await I.seeItemIsInView(3)
  })

  test("loop=true wraps both directions at boundaries with coherent indicator state", async ({ page, controls }) => {
    await controls.bool("loop", true)
    await waitForScrollSettle(page)
    await I.seeIndicatorIsCurrent(0)

    await I.clickPreviousTrigger()
    await waitForScrollSettle(page)
    await I.seeIndicatorIsCurrent(2)
    await I.seeItemIsInView(4)
    await I.seeItemIsInView(5)

    await I.clickNextTrigger()
    await waitForScrollSettle(page)
    await I.seeIndicatorIsCurrent(0)
    await I.seeItemIsInView(0)
    await I.seeItemIsInView(1)
  })

  test("drag release after hold keeps indicator in sync with snapped page", async ({ page, ui }) => {
    await swipe(page, "left", 320, 500)
    await ui.wait(180)
    await ui.mouseup()

    await I.seeIndicatorIsCurrent(1)
    await I.seeItemIsInView(2)
    await I.seeItemIsInView(3)
    await I.dontSeeItemIsInView(0)
  })

  test("dragging back after hold updates page to previous snap point", async ({ page, ui }) => {
    await I.clickIndicator(2)
    await I.seeIndicatorIsCurrent(2)
    await waitForScrollSettle(page)

    await swipe(page, "right", 320, 500)
    await ui.wait(180)
    await ui.mouseup()

    await I.seeIndicatorIsCurrent(1)
    await I.seeItemIsInView(2)
    await I.seeItemIsInView(3)
    await I.dontSeeItemIsInView(4)
  })

  test("repeated drag-hold-release cycles maintain page state", async ({ page, ui }) => {
    await swipe(page, "left", 320, 500)
    await ui.wait(120)
    await ui.mouseup()
    await I.seeIndicatorIsCurrent(1)

    await swipe(page, "left", 320, 500)
    await ui.wait(180)
    await ui.mouseup()
    await I.seeIndicatorIsCurrent(2)
    await I.seeItemIsInView(4)
    await I.seeItemIsInView(5)

    await swipe(page, "right", 320, 500)
    await ui.wait(150)
    await ui.mouseup()
    await I.seeIndicatorIsCurrent(1)
    await I.seeItemIsInView(2)
    await I.seeItemIsInView(3)
  })

  test("indicator keyboard navigation", async () => {
    await I.focusIndicator(0)
    await I.pressKey("ArrowRight")
    await I.seeItemIsInView(1)
  })

  test("[loop=true] should loop slides", async ({ controls }) => {
    await controls.bool("loop")
    await I.dontSeePreviousTriggerIsDisabled()

    await I.clickNextTrigger()
    await I.clickNextTrigger()
    await I.seeItemIsInView(5)

    await I.clickNextTrigger()
    await I.seeItemIsInView(0)
  })
})
