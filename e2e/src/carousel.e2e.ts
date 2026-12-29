import { CarouselModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../_test"
import { delayFrames, part } from "../_utils"

const viewport = (page: Page) => page.locator(part("carousel", "viewport"))
const item = (page: Page, index: number) => page.locator(`${part("carousel", "item")}[data-index="${index}"]`)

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

  test("[loop=true] autoplay holds while the pointer is over the carousel", async ({ page, controls, ui }) => {
    await controls.bool("loop", true)
    await page.clock.install()

    await I.clickAutoplayTrigger()
    await I.seeIsPlaying()
    await ui.moveCursorTo({ x: 0, y: 0 })

    await page.clock.fastForward(4500)
    await I.seeIndicatorIsCurrent(1)

    await I.hoverViewport()
    await page.clock.fastForward(10_000)
    await I.seeIndicatorIsCurrent(1)
    await I.seeIsPlaying()

    await ui.moveCursorTo({ x: 0, y: 0 })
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

    await I.dragViewport({ x: -20, y: 0 }, { steps: 12, release: false })
    await ui.wait(40)
    await expect(viewport(page)).toHaveCSS("scroll-snap-type", "none")

    await I.releasePointer()
    await expect(viewport(page)).toHaveCSS("scroll-snap-type", "none")

    await I.waitForScrollSettle()
    await expect(viewport(page)).toHaveCSS("scroll-snap-type", "x mandatory")

    await I.seeIndicatorIsCurrent(0)
    await I.seeItemIsInView(0)
    await I.seeItemIsInView(1)
  })

  test("slide content and size changes do not interrupt an active drag", async ({ page, ui }) => {
    await I.dragViewport({ x: -200, y: 0 }, { steps: 30, release: false })
    const position = await viewport(page).evaluate((el) => el.scrollLeft)
    expect(position).toBeGreaterThan(100)

    await item(page, 0).evaluate((el: HTMLElement) => {
      el.appendChild(document.createElement("span"))
      el.style.height = `${el.offsetHeight + 20}px`
    })
    await ui.wait(100)

    await expect.poll(() => viewport(page).evaluate((el) => el.scrollLeft)).toBeCloseTo(position, 0)
    await I.releasePointer()
  })

  test("drag interruption and immediate restart resolves to final drag target", async ({ page, ui }) => {
    // Relative to the page width so the second drag ends nearest the last page
    const width = await viewport(page).evaluate((el) => el.clientWidth)

    await I.dragViewport({ x: -Math.round(width * 0.6), y: 0 }, { steps: 30, release: false })
    await ui.wait(60)
    await I.releasePointer()

    await I.dragViewport({ x: -width, y: 0 }, { steps: 30, release: false })
    await ui.wait(80)
    await I.releasePointer()
    await I.waitForScrollSettle()

    await I.seeIndicatorIsCurrent(2)
    await I.seeItemIsInView(4)
    await I.seeItemIsInView(5)
  })

  test("indicator click during settling wins over drag settle target", async ({ ui }) => {
    await I.dragViewport({ x: -320, y: 0 }, { steps: 40, release: false })
    await ui.wait(70)
    await I.releasePointer()

    await I.clickIndicator(2)
    await I.waitForScrollSettle()

    await I.seeIndicatorIsCurrent(2)
    await I.seeItemIsInView(4)
    await I.seeItemIsInView(5)
  })

  test("wheel scroll followed by drag updates to the correct final page", async ({ ui }) => {
    await I.wheelViewport({ deltaX: 500 })
    await I.waitForScrollSettle()
    await I.seeIndicatorIsCurrent(1)

    await I.dragViewport({ x: -320, y: 0 }, { steps: 40, release: false })
    await ui.wait(80)
    await I.releasePointer()
    await I.waitForScrollSettle()

    await I.seeIndicatorIsCurrent(2)
    await I.seeItemIsInView(4)
    await I.seeItemIsInView(5)
  })

  test("rapid next trigger clicks settle on the last page without desync", async () => {
    await I.doubleClickNextTrigger()

    await I.waitForScrollSettle()
    await I.seeIndicatorIsCurrent(2)
    await I.seeItemIsInView(4)
    await I.seeItemIsInView(5)
    await I.seeNextTriggerIsDisabled()
  })

  test("vertical orientation supports wheel, drag, and keyboard page updates", async ({ controls, ui }) => {
    await controls.select("orientation", "vertical")
    await I.clickNextTrigger()
    await I.seeIndicatorIsCurrent(1)

    await I.focusIndicator(1)
    await I.pressKey("ArrowDown")
    await I.seeIndicatorIsCurrent(2)
    await I.seeNextTriggerIsDisabled()

    await I.wheelViewport({ deltaY: 500 })
    await I.waitForScrollSettle()
    await I.seeIndicatorIsCurrent(2)

    await I.dragViewport({ x: 0, y: 320 }, { steps: 40, release: false })
    await ui.wait(80)
    await I.releasePointer()
    await I.waitForScrollSettle()
    await I.seeIndicatorIsCurrent(1)
  })

  test("rtl mode keeps trigger, keyboard, and wheel navigation in sync", async ({ controls }) => {
    await controls.select("dir", "rtl")

    await I.clickNextTrigger()
    await I.seeIndicatorIsCurrent(1)

    await I.focusIndicator(1)
    await I.pressKey("ArrowLeft")
    await I.seeIndicatorIsCurrent(2)
    await I.seeNextTriggerIsDisabled()

    await I.wheelViewport({ deltaX: -500 })
    await I.waitForScrollSettle()
    await I.seeIndicatorIsCurrent(2)

    await I.clickPreviousTrigger()
    await I.seeIndicatorIsCurrent(1)
  })

  test("rtl mode updates the page when wheeling away from the first page", async ({ controls }) => {
    await controls.select("dir", "rtl")

    await I.wheelViewport({ deltaX: -400 })
    await I.seeIndicatorIsCurrent(1)

    await I.wheelViewport({ deltaX: 400 })
    await I.seeIndicatorIsCurrent(0)
  })

  test("loop=false boundary stress keeps page clamped at first and last pages", async ({ controls, ui }) => {
    await controls.bool("loop", false)
    await I.seePreviousTriggerIsDisabled()
    await I.seeIndicatorIsCurrent(0)

    await I.dragViewport({ x: 420, y: 0 }, { steps: 45, release: false })
    await ui.wait(70)
    await I.releasePointer()
    await I.waitForScrollSettle()
    await I.seeIndicatorIsCurrent(0)

    await I.wheelViewport({ deltaX: -500 })
    await I.waitForScrollSettle()
    await I.seeIndicatorIsCurrent(0)

    await I.clickNextTrigger()
    await I.clickNextTrigger()
    await I.waitForScrollSettle()
    await I.seeIndicatorIsCurrent(2)
    await I.seeNextTriggerIsDisabled()

    await I.dragViewport({ x: -420, y: 0 }, { steps: 45, release: false })
    await ui.wait(70)
    await I.releasePointer()
    await I.waitForScrollSettle()
    await I.seeIndicatorIsCurrent(2)

    await I.wheelViewport({ deltaX: 500 })
    await I.waitForScrollSettle()
    await I.seeIndicatorIsCurrent(2)
  })

  test("switching orientation while on page 2 keeps page state and navigation coherent", async ({ controls }) => {
    await I.clickIndicator(2)
    await I.seeIndicatorIsCurrent(2)
    await I.waitForScrollSettle()

    await controls.select("orientation", "vertical")
    await I.waitForScrollSettle()
    await I.seeIndicatorIsCurrent(2)
    await I.seeNextTriggerIsDisabled()

    await I.clickPreviousTrigger()
    await I.seeIndicatorIsCurrent(1)

    await controls.select("orientation", "horizontal")
    await I.waitForScrollSettle()
    await I.seeIndicatorIsCurrent(1)

    await I.clickNextTrigger()
    await I.seeIndicatorIsCurrent(2)
  })

  test("switching dir while mid-page preserves page and remaps keyboard navigation", async ({ controls }) => {
    await I.clickNextTrigger()
    await I.seeIndicatorIsCurrent(1)

    await controls.select("dir", "rtl")
    await I.waitForScrollSettle()
    await I.seeIndicatorIsCurrent(1)

    await I.focusIndicator(1)
    await I.pressKey("ArrowLeft")
    await I.seeIndicatorIsCurrent(2)

    await controls.select("dir", "ltr")
    await I.waitForScrollSettle()
    await I.seeIndicatorIsCurrent(2)

    await I.focusIndicator(2)
    await I.pressKey("ArrowLeft")
    await I.seeIndicatorIsCurrent(1)
  })

  test("changing slidesPerPage at runtime clamps and preserves coherent page state", async ({ controls }) => {
    await I.clickIndicator(2)
    await I.seeIndicatorIsCurrent(2)
    await I.waitForScrollSettle()

    await controls.num("slidesPerPage", "3")
    await I.waitForScrollSettle()
    await I.seeIndicatorIsCurrent(1)
    await I.seeItemIsInView(3)
    await I.seeItemIsInView(4)
    await I.seeItemIsInView(5)
    await I.seeNextTriggerIsDisabled()

    await controls.num("slidesPerPage", "1")
    await I.waitForScrollSettle()
    await I.seeIndicatorIsCurrent(1)
    await I.dontSeePreviousTriggerIsDisabled()
    await I.dontSeeNextTriggerIsDisabled()

    await I.clickNextTrigger()
    await I.seeIndicatorIsCurrent(2)
  })

  test("slidesPerMove='auto' advances by slidesPerPage", async ({ controls }) => {
    await controls.select("slidesPerMove", "auto")
    await I.waitForScrollSettle()
    await I.seeIndicatorIsCurrent(0)

    await I.clickNextTrigger()
    await I.waitForScrollSettle()
    await I.seeIndicatorIsCurrent(1)
    await I.seeItemIsInView(2)
    await I.seeItemIsInView(3)
    await I.dontSeeItemIsInView(1)
  })

  test("slidesPerMove='1' advances one slide per page transition", async ({ controls }) => {
    await controls.select("slidesPerMove", "1")
    await I.waitForScrollSettle()
    await I.seeIndicatorIsCurrent(0)

    await I.clickNextTrigger()
    await I.waitForScrollSettle()
    await I.seeIndicatorIsCurrent(1)
    await I.seeItemIsInView(1)
    await I.seeItemIsInView(2)
    await I.dontSeeItemIsInView(0)

    await I.clickNextTrigger()
    await I.waitForScrollSettle()
    await I.seeIndicatorIsCurrent(2)
    await I.seeItemIsInView(2)
    await I.seeItemIsInView(3)
    await I.dontSeeItemIsInView(1)
  })

  test("slidesPerMove='2' advances two slides per page transition", async ({ controls }) => {
    await controls.select("slidesPerMove", "2")
    await I.waitForScrollSettle()
    await I.seeIndicatorIsCurrent(0)

    await I.clickNextTrigger()
    await I.waitForScrollSettle()
    await I.seeIndicatorIsCurrent(1)
    await I.seeItemIsInView(2)
    await I.seeItemIsInView(3)
    await I.dontSeeItemIsInView(1)

    await I.clickNextTrigger()
    await I.waitForScrollSettle()
    await I.seeIndicatorIsCurrent(2)
    await I.seeItemIsInView(4)
    await I.seeItemIsInView(5)
    await I.dontSeeItemIsInView(3)
  })

  test("changing slidesPerMove at runtime while mid-page clamps to valid page and keeps controls in sync", async ({
    controls,
  }) => {
    await controls.select("slidesPerMove", "1")
    await I.waitForScrollSettle()

    await I.clickIndicator(4)
    await I.waitForScrollSettle()
    await I.seeIndicatorIsCurrent(4)
    await I.seeItemIsInView(4)
    await I.seeItemIsInView(5)

    await controls.select("slidesPerMove", "2")
    await I.waitForScrollSettle()
    await I.seeIndicatorIsCurrent(2)
    await I.seeItemIsInView(4)
    await I.seeItemIsInView(5)
    await I.seeNextTriggerIsDisabled()
  })

  test("click and drag navigation converge to the same page state", async ({ ui }) => {
    await I.clickNextTrigger()
    await I.waitForScrollSettle()
    await I.seeIndicatorIsCurrent(1)
    await I.seeItemIsInView(2)
    await I.seeItemIsInView(3)

    await I.clickPreviousTrigger()
    await I.waitForScrollSettle()
    await I.seeIndicatorIsCurrent(0)

    await I.dragViewport({ x: -320, y: 0 }, { steps: 45, release: false })
    await ui.wait(80)
    await I.releasePointer()
    await I.waitForScrollSettle()
    await I.seeIndicatorIsCurrent(1)
    await I.seeItemIsInView(2)
    await I.seeItemIsInView(3)
  })

  test("loop=true wraps both directions at boundaries with coherent indicator state", async ({ controls }) => {
    await controls.bool("loop", true)
    await I.waitForScrollSettle()
    await I.seeIndicatorIsCurrent(0)

    await I.clickPreviousTrigger()
    await I.waitForScrollSettle()
    await I.seeIndicatorIsCurrent(2)
    await I.seeItemIsInView(4)
    await I.seeItemIsInView(5)

    await I.clickNextTrigger()
    await I.waitForScrollSettle()
    await I.seeIndicatorIsCurrent(0)
    await I.seeItemIsInView(0)
    await I.seeItemIsInView(1)
  })

  test("drag release after hold keeps indicator in sync with snapped page", async ({ ui }) => {
    await I.dragViewport({ x: -320, y: 0 }, { steps: 50, release: false })
    await ui.wait(180)
    await I.releasePointer()

    await I.seeIndicatorIsCurrent(1)
    await I.seeItemIsInView(2)
    await I.seeItemIsInView(3)
    await I.dontSeeItemIsInView(0)
  })

  test("dragging back after hold updates page to previous snap point", async ({ ui }) => {
    await I.clickIndicator(2)
    await I.seeIndicatorIsCurrent(2)
    await I.waitForScrollSettle()

    await I.dragViewport({ x: 320, y: 0 }, { steps: 50, release: false })
    await ui.wait(180)
    await I.releasePointer()

    await I.seeIndicatorIsCurrent(1)
    await I.seeItemIsInView(2)
    await I.seeItemIsInView(3)
    await I.dontSeeItemIsInView(4)
  })

  test("repeated drag-hold-release cycles maintain page state", async ({ ui }) => {
    await I.dragViewport({ x: -320, y: 0 }, { steps: 50, release: false })
    await ui.wait(120)
    await I.releasePointer()
    await I.seeIndicatorIsCurrent(1)

    await I.dragViewport({ x: -320, y: 0 }, { steps: 50, release: false })
    await ui.wait(180)
    await I.releasePointer()
    await I.seeIndicatorIsCurrent(2)
    await I.seeItemIsInView(4)
    await I.seeItemIsInView(5)

    await I.dragViewport({ x: 320, y: 0 }, { steps: 50, release: false })
    await ui.wait(150)
    await I.releasePointer()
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

test.describe("carousel / viewport keyboard", () => {
  test.beforeEach(async ({ page }) => {
    I = new CarouselModel({ page })
    await page.goto("/carousel/basic")
  })

  test("arrow keys, Home and End change the page", async () => {
    await I.focusViewport()
    await I.pressKey("ArrowRight")
    await I.seeIndicatorIsCurrent(1)
    await I.pressKey("ArrowLeft")
    await I.seeIndicatorIsCurrent(0)
    await I.pressKey("End")
    await I.seeIndicatorIsCurrent(2)
    await I.pressKey("Home")
    await I.seeIndicatorIsCurrent(0)
  })

  test("arrow keys follow the reading direction in rtl", async ({ controls }) => {
    await controls.select("dir", "rtl")
    await I.focusViewport()
    await I.pressKey("ArrowLeft")
    await I.seeIndicatorIsCurrent(1)
    await I.pressKey("ArrowRight")
    await I.seeIndicatorIsCurrent(0)
  })

  test("arrow keys keep their direction in a vertical rtl carousel", async ({ controls }) => {
    await controls.select("orientation", "vertical")
    await controls.select("dir", "rtl")
    await I.focusViewport()
    await I.pressKey("ArrowRight")
    await I.seeIndicatorIsCurrent(1)
    await I.pressKey("ArrowLeft")
    await I.seeIndicatorIsCurrent(0)
  })

  test("a text field in a slide keeps its keys", async ({ page }) => {
    await I.clickNextTrigger()
    await I.seeIndicatorIsCurrent(1)

    await item(page, 2).evaluate((el) => {
      const input = document.createElement("input")
      input.setAttribute("aria-label", "Note")
      el.append(input)
    })
    const input = page.getByRole("textbox", { name: "Note" })
    await input.fill("hello")

    await I.pressKey("Home")
    await I.pressKey("ArrowRight")
    await I.type("X")
    await expect(input).toHaveValue("hXello")

    await I.pressKey("End")
    await I.pressKey("ArrowLeft")
    await I.type("Y")
    await expect(input).toHaveValue("hXellYo")
    await I.seeIndicatorIsCurrent(1)
  })
})

test.describe("carousel / changing slides", () => {
  test.beforeEach(async ({ page }) => {
    I = new CarouselModel({ page })
    await page.goto("/carousel/mutation")
  })

  test("an added slide gets a page once it fills one", async ({ ui }) => {
    await I.clickNextTrigger()
    await I.seeIndicatorIsCurrent(1)
    await I.seeNextTriggerIsDisabled()

    await ui.clickButton("Add slide")
    await ui.clickButton("Add slide")
    await I.seeNumberOfItems(6)
    await I.seeIndicatorIsCurrent(1)

    await I.clickNextTrigger()
    await I.seeIndicatorIsCurrent(2)
    await I.seeNextTriggerIsDisabled()
    await I.seeItemIsInView(5)
  })

  test("removing the current page's slides goes to the last page left", async ({ ui }) => {
    await I.clickNextTrigger()
    await I.seeIndicatorIsCurrent(1)

    await ui.clickButton("Remove slide")
    await ui.clickButton("Remove slide")
    await I.seeNumberOfItems(2)
    await I.seeIndicatorIsCurrent(0)
    await I.seePreviousTriggerIsDisabled()
    await I.seeNextTriggerIsDisabled()
  })
})

test.describe("carousel / hidden", () => {
  test("reopening a dialog shows the page it closed on", async ({ page, ui }) => {
    I = new CarouselModel({ page })
    await page.goto("/carousel/dialog")

    await ui.clickButton("View product images")
    await I.clickNextTrigger()
    await I.clickNextTrigger()
    await I.seeItemIsInView(2)

    await I.pressKey("Escape")
    await expect(page.getByRole("dialog")).toBeHidden()

    await ui.clickButton("View product images")
    await I.seeItemIsInView(2)
    await I.dontSeeItemIsInView(0)
  })
})

test.describe("carousel / focus", () => {
  // The last slide's, out of view at first
  const addField = async (page: Page) => {
    await item(page, 5).evaluate((el) => {
      const input = document.createElement("input")
      input.setAttribute("aria-label", "Note")
      el.append(input)
    })
    return page.getByLabel("Note")
  }

  test.beforeEach(async ({ page }) => {
    I = new CarouselModel({ page })
    await page.goto("/carousel/basic")
  })

  test("the next trigger keeps focus on the last page", async () => {
    await I.focusNextTrigger()
    await I.pressKey("Enter")
    await I.seeIndicatorIsCurrent(1)
    await I.pressKey("Enter")
    await I.seeIndicatorIsCurrent(2)
    await I.seeNextTriggerIsDisabled()
    await I.seeNextTriggerIsFocused()

    await I.pressKey("Enter")
    await I.seeIndicatorIsCurrent(2)
  })

  test("the previous trigger keeps focus on the first page", async () => {
    await I.clickNextTrigger()
    await I.seeIndicatorIsCurrent(1)
    await I.focusPreviousTrigger()
    await I.pressKey("Enter")
    await I.seeIndicatorIsCurrent(0)
    await I.seePreviousTriggerIsDisabled()
    await I.seePreviousTriggerIsFocused()
  })

  test("the viewport is a tab stop only while the slides have no controls", async ({ page }) => {
    await expect(viewport(page)).toHaveAttribute("tabindex", "0")
    await addField(page)
    await expect(viewport(page)).toHaveAttribute("tabindex", "-1")
  })

  test("tabbing to a slide out of view goes to its page", async ({ page }) => {
    const field = await addField(page)
    await I.focusNextTrigger()
    await I.pressKey("Shift+Tab")
    await expect(field).toBeFocused()
    await I.seeIndicatorIsCurrent(2)
    await I.seeItemIsInView(5)
  })

  test("pressing a field in a slide out of view leaves the page", async ({ page }) => {
    const field = await addField(page)
    // A press focuses without scrolling
    await field.dispatchEvent("pointerdown", { pointerType: "mouse" })
    await field.evaluate((el) => el.focus({ preventScroll: true }))
    await expect(field).toBeFocused()
    await I.seeIndicatorIsCurrent(0)
  })
})

test.describe("carousel / reduced motion", () => {
  test("the page changes without scrolling through", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" })
    I = new CarouselModel({ page })
    await page.goto("/carousel/basic")
    await I.seeItemIsInView(0)

    await viewport(page).evaluate((el) => {
      const positions: number[] = []
      Object.assign(window, { positions })
      el.addEventListener("scroll", () => positions.push(el.scrollLeft))
    })
    await I.clickNextTrigger()
    await I.seeItemIsInView(2)
    expect(await page.evaluate(() => (window as unknown as { positions: number[] }).positions.length)).toBe(1)
  })
})

test.describe("carousel / resize", () => {
  test("resizing keeps the page", async ({ page }) => {
    await page.setViewportSize({ width: 1200, height: 800 })
    I = new CarouselModel({ page })
    await page.goto("/carousel/basic")
    await I.clickNextTrigger()
    await I.waitForScrollSettle()

    await page.setViewportSize({ width: 700, height: 800 })
    await I.seeIndicatorIsCurrent(1)
    await I.seeItemIsInView(2)
    await I.seeItemIsInView(3)
    await I.dontSeeItemIsInView(1)
  })

  test("resizing during a page change still lands on the page", async ({ page }) => {
    await page.setViewportSize({ width: 1200, height: 800 })
    I = new CarouselModel({ page })
    await page.goto("/carousel/basic")
    await I.seeItemIsInView(0)

    await I.clickNextTrigger()
    await expect.poll(() => viewport(page).evaluate((el) => el.scrollLeft)).toBeGreaterThan(0)
    await page.setViewportSize({ width: 700, height: 800 })
    await I.waitForScrollSettle()

    await I.seeIndicatorIsCurrent(1)
    const viewportBox = await viewport(page).boundingBox()
    const itemBox = await item(page, 2).boundingBox()
    expect(itemBox!.x).toBeCloseTo(viewportBox!.x, 0)
  })
})

test.describe("carousel / live region", () => {
  test("slides are announced only while autoplay is off", async ({ page }) => {
    I = new CarouselModel({ page })
    await page.goto("/carousel/basic")
    await expect(viewport(page)).toHaveAttribute("aria-live", "polite")
    await I.clickAutoplayTrigger()
    await expect(viewport(page)).toHaveAttribute("aria-live", "off")
    await I.clickAutoplayTrigger()
    await expect(viewport(page)).toHaveAttribute("aria-live", "polite")
  })
})

test.describe("carousel / mouse drag off", () => {
  test("dragging leaves the page", async ({ page }) => {
    I = new CarouselModel({ page })
    await page.goto("/carousel/mutation")
    await I.seeItemIsInView(0)
    await I.dragViewport({ x: -200, y: 0 })
    await I.seeIndicatorIsCurrent(0)
    await I.seeItemIsInView(0)
  })
})

test.describe("carousel / controlled refused", () => {
  test.beforeEach(async ({ page }) => {
    I = new CarouselModel({ page })
    await page.goto("/carousel/controlled-refused")
  })

  test("a refused scroll goes back to the kept page", async ({ page }) => {
    await I.clickNextTrigger()
    await I.seeItemIsInView(1)
    await I.waitForScrollSettle()

    const kept = await viewport(page).evaluate((el) => el.scrollLeft)
    await I.dragViewport({ x: -400, y: 0 })

    await I.seeIndicatorIsCurrent(1)
    await expect.poll(() => viewport(page).evaluate((el) => el.scrollLeft)).toBe(kept)
  })

  test("late frames: a new drag isn't scrolled away", async ({ page }) => {
    await delayFrames(page, 600)

    await viewport(page).hover()
    await page.mouse.wheel(2000, 0)
    await page.waitForTimeout(500)

    const scrolled = await viewport(page).evaluate((el) => el.scrollLeft)
    await page.mouse.down()
    await page.waitForTimeout(900)
    expect(await viewport(page).evaluate((el) => el.scrollLeft)).toBe(scrolled)

    await page.mouse.up()
    await expect.poll(() => viewport(page).evaluate((el) => el.scrollLeft)).toBe(0)
  })

  test("an accepted scroll stays on its page", async () => {
    await I.dragViewport({ x: -400, y: 0 })
    await I.waitForScrollSettle()

    await I.seeIndicatorIsCurrent(1)
    await I.seeItemIsInView(1)
  })
})
