import { Model, partSelector } from "../model"
import type { ClickOptions, Point, WheelOptions } from "../types"

const root = partSelector("carousel", "root")
// Real slides only: a looping carousel also renders copies
const item = `${partSelector("carousel", "item")}:not([data-clone])`
const indicator = partSelector("carousel", "indicator")

export interface DragViewportOptions {
  /** Pointer moves between press and release. @default 10 */
  steps?: number | undefined
}

/** Scroll offsets, in px. `left` is negative when scrolled in right-to-left */
export interface ScrollPosition {
  left: number
  top: number
}

/** How long the slides must hold still to count as settled, in ms */
const SCROLL_SETTLE_DURATION = 150

/** How long the pointer rests before release, in ms, so the drag places the slides instead of flicking them */
const DRAG_REST_DURATION = 100

const DRAG_STEPS = 10

/** Drives a carousel. Items and indicators are found by their index, from 0 */
export class CarouselModel extends Model {
  static readonly anchor = root
  readonly component = "Carousel"

  get rootPart() {
    return this.find({ from: this.root(), name: "root", css: root, self: true })
  }

  get viewport() {
    return this.find({ from: this.rootPart, name: "viewport", css: partSelector("carousel", "viewport") })
  }

  get items() {
    return this.find({ from: this.rootPart, name: "items", css: item })
  }

  item(index: number) {
    return this.find({ from: this.rootPart, name: `item(${index})`, css: `${item}[data-index="${index}"]` })
  }

  get indicators() {
    return this.find({ from: this.rootPart, name: "indicators", css: indicator })
  }

  indicator(index: number) {
    return this.find({ from: this.rootPart, name: `indicator(${index})`, css: `${indicator}[data-index="${index}"]` })
  }

  get previousTrigger() {
    return this.find({
      from: this.rootPart,
      name: "previousTrigger",
      css: partSelector("carousel", "previous-trigger"),
    })
  }

  get nextTrigger() {
    return this.find({ from: this.rootPart, name: "nextTrigger", css: partSelector("carousel", "next-trigger") })
  }

  get autoplayTrigger() {
    return this.find({
      from: this.rootPart,
      name: "autoplayTrigger",
      css: partSelector("carousel", "autoplay-trigger"),
    })
  }

  /** Where `pressViewport` and `movePointerBy` left the pointer, from the viewport's top-left corner */
  private pointer: Point | undefined

  private async viewportCenter(): Promise<Point> {
    await this.waitFor(this.viewport)
    const box = await this.driver.box(this.viewport)
    if (!box) throw new Error("viewport has no box")
    return { x: box.width / 2, y: box.height / 2 }
  }

  protected parts() {
    return {
      viewport: this.viewport,
      items: this.items,
      indicators: this.indicators,
      previousTrigger: this.previousTrigger,
      nextTrigger: this.nextTrigger,
    }
  }

  // Actions

  clickPreviousTrigger(options: ClickOptions = {}) {
    return this.act({
      name: "clickPreviousTrigger",
      options,
      run: (interactionType) =>
        this.press({ target: this.previousTrigger, interactionType, delay: options.delay, force: options.force }),
    })
  }

  clickNextTrigger(options: ClickOptions = {}) {
    return this.act({
      name: "clickNextTrigger",
      options,
      run: (interactionType) =>
        this.press({ target: this.nextTrigger, interactionType, delay: options.delay, force: options.force }),
    })
  }

  /** Two quick clicks on the next trigger */
  doubleClickNextTrigger() {
    return this.act({
      name: "doubleClickNextTrigger",
      run: async () => {
        await this.waitFor(this.nextTrigger)
        await this.driver.doubleClick(this.nextTrigger)
      },
    })
  }

  clickAutoplayTrigger(options: ClickOptions = {}) {
    return this.act({
      name: "clickAutoplayTrigger",
      options,
      run: (interactionType) =>
        this.press({ target: this.autoplayTrigger, interactionType, delay: options.delay, force: options.force }),
    })
  }

  clickIndicator(index: number, options: ClickOptions = {}) {
    return this.act({
      name: "clickIndicator",
      args: [index],
      options,
      run: (interactionType) =>
        this.press({ target: this.indicator(index), interactionType, delay: options.delay, force: options.force }),
    })
  }

  focusIndicator(index: number) {
    return this.act({
      name: "focusIndicator",
      args: [index],
      run: async () => {
        await this.waitFor(this.indicator(index))
        await this.driver.focus(this.indicator(index))
      },
    })
  }

  focusNextTrigger() {
    return this.act({
      name: "focusNextTrigger",
      run: async () => {
        await this.waitFor(this.nextTrigger)
        await this.driver.focus(this.nextTrigger)
      },
    })
  }

  focusPreviousTrigger() {
    return this.act({
      name: "focusPreviousTrigger",
      run: async () => {
        await this.waitFor(this.previousTrigger)
        await this.driver.focus(this.previousTrigger)
      },
    })
  }

  /** Focuses the viewport, where the arrow keys, Home and End change the page */
  focusViewport() {
    return this.act({
      name: "focusViewport",
      run: async () => {
        await this.waitFor(this.viewport)
        await this.driver.focus(this.viewport)
      },
    })
  }

  hoverViewport() {
    return this.act({
      name: "hoverViewport",
      run: async () => {
        await this.waitFor(this.viewport)
        await this.driver.hover(this.viewport)
      },
    })
  }

  /** Turns the mouse wheel over the viewport's center */
  wheelViewport(options: WheelOptions) {
    return this.act({
      name: "wheelViewport",
      args: [options],
      run: async () => {
        await this.waitFor(this.viewport)
        await this.driver.wheel(this.viewport, options)
      },
    })
  }

  /** Drags the viewport from its center by `offset` px, rests, then releases. See `flickViewport` for a fast release */
  dragViewport(offset: Point, options: DragViewportOptions = {}) {
    return this.act({
      name: "dragViewport",
      args: [offset],
      run: async () => {
        const from = await this.viewportCenter()
        await this.driver.drag(this.viewport, {
          from,
          to: { x: from.x + offset.x, y: from.y + offset.y },
          steps: options.steps ?? DRAG_STEPS,
          release: false,
        })
        await this.driver.wait(DRAG_REST_DURATION)
        await this.driver.releasePointer()
      },
    })
  }

  /** Drags the viewport from its center by `offset` px and releases while still moving. In Playwright, Chromium only */
  flickViewport(offset: Point) {
    return this.act({
      name: "flickViewport",
      args: [offset],
      run: async () => {
        const from = await this.viewportCenter()
        await this.driver.flick(this.viewport, { from, to: { x: from.x + offset.x, y: from.y + offset.y } })
      },
    })
  }

  /** Presses the viewport's center and leaves the pointer down, until `releasePointer` */
  pressViewport() {
    return this.act({
      name: "pressViewport",
      run: async () => {
        this.pointer = await this.viewportCenter()
        await this.driver.movePointerTo(this.viewport, { position: this.pointer })
        await this.driver.pressPointer()
      },
    })
  }

  /** Moves the pointer by `offset` px from where `pressViewport` or the last move left it */
  movePointerBy(offset: Point) {
    return this.act({
      name: "movePointerBy",
      args: [offset],
      run: async () => {
        const from = this.pointer
        if (!from) throw new Error("press the viewport with `pressViewport` before moving the pointer")
        for (let step = 1; step <= DRAG_STEPS; step++) {
          const progress = step / DRAG_STEPS
          this.pointer = { x: from.x + offset.x * progress, y: from.y + offset.y * progress }
          await this.driver.movePointerTo(this.viewport, { position: this.pointer })
        }
      },
    })
  }

  /** Waits until the slides stop moving */
  waitForScrollSettle() {
    return this.act({
      name: "waitForScrollSettle",
      run: async () => {
        const { timeout, interval } = this.driver.options
        let last = (await this.waitFor(this.viewport)).scroll
        let still = 0

        for (let elapsed = 0; still < SCROLL_SETTLE_DURATION; elapsed += interval) {
          if (elapsed >= timeout) throw new Error(`viewport was still scrolling after ${timeout}ms`)
          await this.driver.wait(interval)

          const { scroll } = await this.waitFor(this.viewport)
          still = scroll.left === last.left && scroll.top === last.top ? still + interval : 0
          last = scroll
        }
      },
    })
  }

  // Grabbers

  /** Index of the current indicator, or `null` */
  async grabCurrentIndicator(): Promise<number | null> {
    const indicators = await this.driver.snapshot(this.indicators)
    const current = indicators.find((el) => el.attrs["data-current"] != null)
    return current ? Number(current.attrs["data-index"]) : null
  }

  async grabIsPlaying() {
    return (await this.first(this.autoplayTrigger))?.attrs["data-pressed"] != null
  }

  async grabScrollPosition(): Promise<ScrollPosition> {
    const { scroll } = await this.waitFor(this.viewport)
    return { left: scroll.left, top: scroll.top }
  }

  // Assertions

  /** The viewport is scrolled to this position, to the nearest px */
  seeScrollPosition(position: ScrollPosition) {
    return this.see({
      name: "seeScrollPosition",
      args: [position],
      check: async () => {
        const { left, top } = await this.grabScrollPosition()
        return {
          pass: Math.abs(left - position.left) < 1 && Math.abs(top - position.top) < 1,
          actual: `scroll position is ${JSON.stringify({ left, top })}`,
        }
      },
    })
  }

  seeNumberOfItems(count: number) {
    return this.see({
      name: "seeNumberOfItems",
      args: [count],
      check: async () => {
        const [group, items] = await Promise.all([this.first(this.viewport), this.driver.snapshot(this.items)])
        return {
          pass: !!group?.visible && items.length === count,
          actual: group?.visible ? `${items.length} items` : "viewport is not visible",
        }
      },
    })
  }

  /** The item is marked `data-inview` */
  seeItemIsInView(index: number) {
    return this.see({
      name: "seeItemIsInView",
      args: [index],
      check: async () => {
        const el = await this.first(this.item(index))
        return { pass: el?.attrs["data-inview"] != null, actual: el ? "item is not in view" : "item not found" }
      },
    })
  }

  dontSeeItemIsInView(index: number) {
    return this.see({
      name: "dontSeeItemIsInView",
      args: [index],
      check: async () => {
        const el = await this.first(this.item(index))
        return { pass: !!el && el.attrs["data-inview"] == null, actual: el ? "item is in view" : "item not found" }
      },
    })
  }

  /** The viewport is scrolled away from this position, by 1px or more */
  dontSeeScrollPosition(position: ScrollPosition) {
    return this.see({
      name: "dontSeeScrollPosition",
      args: [position],
      check: async () => {
        const { left, top } = await this.grabScrollPosition()
        return {
          pass: Math.abs(left - position.left) >= 1 || Math.abs(top - position.top) >= 1,
          actual: `scroll position is ${JSON.stringify({ left, top })}`,
        }
      },
    })
  }

  /** The item lines up with the viewport's start edge: the left, the right in right-to-left, or the top when vertical */
  seeItemIsAtStart(index: number) {
    return this.see({
      name: "seeItemIsAtStart",
      args: [index],
      check: async () => {
        const { attrs } = await this.waitFor(this.viewport)
        const [viewport, box] = await Promise.all([this.driver.box(this.viewport), this.driver.box(this.item(index))])
        if (!viewport || !box) return { pass: false, actual: "item not found" }

        let distance = box.x - viewport.x
        if (attrs["dir"] === "rtl") distance = viewport.x + viewport.width - (box.x + box.width)
        if (attrs["data-orientation"] === "vertical") distance = box.y - viewport.y
        return { pass: Math.abs(distance) < 1, actual: `item is ${distance}px from the start` }
      },
    })
  }

  /** The indicator marks the current page */
  seeIndicatorIsCurrent(index: number) {
    return this.see({
      name: "seeIndicatorIsCurrent",
      args: [index],
      check: async () => {
        const current = await this.grabCurrentIndicator()
        return { pass: current === index, actual: `current indicator is ${current}` }
      },
    })
  }

  dontSeeIndicatorIsCurrent(index: number) {
    return this.see({
      name: "dontSeeIndicatorIsCurrent",
      args: [index],
      check: async () => {
        const el = await this.first(this.indicator(index))
        return { pass: !!el && el.attrs["data-current"] == null, actual: el ? "indicator is current" : "no indicator" }
      },
    })
  }

  seePreviousTriggerIsDisabled() {
    return this.see({
      name: "seePreviousTriggerIsDisabled",
      check: async () => ({
        pass: !!(await this.first(this.previousTrigger))?.disabled,
        actual: "previous trigger is enabled",
      }),
    })
  }

  dontSeePreviousTriggerIsDisabled() {
    return this.see({
      name: "dontSeePreviousTriggerIsDisabled",
      check: async () => {
        const el = await this.first(this.previousTrigger)
        return { pass: !!el && !el.disabled, actual: "previous trigger is disabled" }
      },
    })
  }

  seeNextTriggerIsDisabled() {
    return this.see({
      name: "seeNextTriggerIsDisabled",
      check: async () => ({
        pass: !!(await this.first(this.nextTrigger))?.disabled,
        actual: "next trigger is enabled",
      }),
    })
  }

  dontSeeNextTriggerIsDisabled() {
    return this.see({
      name: "dontSeeNextTriggerIsDisabled",
      check: async () => {
        const el = await this.first(this.nextTrigger)
        return { pass: !!el && !el.disabled, actual: "next trigger is disabled" }
      },
    })
  }

  seePreviousTriggerIsFocused() {
    return this.see({
      name: "seePreviousTriggerIsFocused",
      check: async () => ({
        pass: !!(await this.first(this.previousTrigger))?.focused,
        actual: "previous trigger is not focused",
      }),
    })
  }

  seeNextTriggerIsFocused() {
    return this.see({
      name: "seeNextTriggerIsFocused",
      check: async () => ({
        pass: !!(await this.first(this.nextTrigger))?.focused,
        actual: "next trigger is not focused",
      }),
    })
  }

  /** Tab reaches the viewport itself */
  seeViewportIsTabStop() {
    return this.see({
      name: "seeViewportIsTabStop",
      check: async () => ({
        pass: (await this.first(this.viewport))?.attrs["tabindex"] === "0",
        actual: "viewport is not a tab stop",
      }),
    })
  }

  dontSeeViewportIsTabStop() {
    return this.see({
      name: "dontSeeViewportIsTabStop",
      check: async () => {
        const el = await this.first(this.viewport)
        return { pass: !!el && el.attrs["tabindex"] !== "0", actual: "viewport is a tab stop" }
      },
    })
  }

  /** Screen readers announce the slides as they change */
  seeSlidesAreAnnounced() {
    return this.see({
      name: "seeSlidesAreAnnounced",
      check: async () => {
        const live = (await this.first(this.viewport))?.attrs["aria-live"]
        return { pass: live === "polite", actual: `aria-live is ${live}` }
      },
    })
  }

  dontSeeSlidesAreAnnounced() {
    return this.see({
      name: "dontSeeSlidesAreAnnounced",
      check: async () => {
        const live = (await this.first(this.viewport))?.attrs["aria-live"]
        return { pass: live === "off", actual: `aria-live is ${live}` }
      },
    })
  }

  /** Autoplay is on: the autoplay trigger is pressed */
  seeIsPlaying() {
    return this.see({
      name: "seeIsPlaying",
      check: async () => ({ pass: await this.grabIsPlaying(), actual: "autoplay is off" }),
    })
  }

  dontSeeIsPlaying() {
    return this.see({
      name: "dontSeeIsPlaying",
      check: async () => ({ pass: !(await this.grabIsPlaying()), actual: "autoplay is on" }),
    })
  }
}
