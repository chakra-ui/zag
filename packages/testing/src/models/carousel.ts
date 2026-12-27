import { Model, partSelector } from "../model"
import type { ClickOptions, Point, WheelOptions } from "../types"

const root = partSelector("carousel", "root")
// Real slides only: a looping carousel also renders copies
const item = `${partSelector("carousel", "item")}:not([data-clone])`
const indicator = partSelector("carousel", "indicator")

export interface DragViewportOptions {
  /** Pointer moves between press and release. @default 10 */
  steps?: number | undefined
  /** Lift the pointer at the end. Turn off to check the drag mid-gesture, then call `releasePointer`. @default true */
  release?: boolean | undefined
}

/** How long the slides must hold still to count as settled, in ms */
const SCROLL_SETTLE_DURATION = 150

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

  /** Drags the viewport from its center by `offset` px and releases */
  dragViewport(offset: Point, options: DragViewportOptions = {}) {
    return this.act({
      name: "dragViewport",
      args: options.release === false ? [offset, { release: false }] : [offset],
      run: async () => {
        await this.waitFor(this.viewport)
        const box = await this.driver.box(this.viewport)
        if (!box) throw new Error("viewport has no box")
        const from = { x: box.width / 2, y: box.height / 2 }
        await this.driver.drag(this.viewport, {
          from,
          to: { x: from.x + offset.x, y: from.y + offset.y },
          steps: options.steps ?? 10,
          release: options.release,
        })
      },
    })
  }

  /** Lifts the pointer a drag left down with `release: false` */
  releasePointer() {
    return this.act({ name: "releasePointer", run: () => this.driver.releasePointer() })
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

  // Assertions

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
