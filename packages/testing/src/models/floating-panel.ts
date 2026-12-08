import { Model, partSelector } from "../model"
import type { Box, ClickOptions, Point, Target } from "../types"

const trigger = partSelector("floating-panel", "trigger")
const content = partSelector("floating-panel", "content")
const stageTrigger = partSelector("floating-panel", "stage-trigger")

export type ResizePlacement = "s" | "w" | "e" | "n" | "sw" | "nw" | "se" | "ne"

export interface WithinOptions {
  /** How far off each value may be, in px. @default 1 */
  within?: number | undefined
}

export interface Size {
  width: number
  height: number
}

/**
 * Drives a floating panel through its trigger. The content is found through the trigger's `aria-controls`, so portals
 * don't matter
 */
export class FloatingPanelModel extends Model {
  static readonly anchor = trigger
  readonly component = "FloatingPanel"

  get trigger() {
    return this.find({ from: this.root(), name: "trigger", css: trigger, self: true })
  }

  get content() {
    return this.controlled({ from: this.trigger, name: "content", css: content })
  }

  get positioner() {
    return this.closest({ from: this.content, name: "positioner", css: partSelector("floating-panel", "positioner") })
  }

  get dragTrigger() {
    return this.find({ from: this.content, name: "dragTrigger", css: partSelector("floating-panel", "drag-trigger") })
  }

  get body() {
    return this.find({ from: this.content, name: "body", css: partSelector("floating-panel", "body") })
  }

  get closeTrigger() {
    return this.find({ from: this.content, name: "closeTrigger", css: partSelector("floating-panel", "close-trigger") })
  }

  get minimizeTrigger() {
    return this.find({ from: this.content, name: "minimizeTrigger", css: `${stageTrigger}[data-stage="minimized"]` })
  }

  get maximizeTrigger() {
    return this.find({ from: this.content, name: "maximizeTrigger", css: `${stageTrigger}[data-stage="maximized"]` })
  }

  get restoreTrigger() {
    return this.find({ from: this.content, name: "restoreTrigger", css: `${stageTrigger}[data-stage="default"]` })
  }

  resizeTrigger(placement: ResizePlacement) {
    const css = `${partSelector("floating-panel", "resize-trigger")}[data-placement="${placement}"]`
    return this.find({ from: this.content, name: `resizeTrigger(${placement})`, css })
  }

  protected parts() {
    return { trigger: this.trigger, content: this.content, positioner: this.positioner, body: this.body }
  }

  private async dragBy(target: Target, offset: Point) {
    await this.waitFor(target)
    const box = await this.driver.box(target)
    if (!box) throw new Error(`${target.name} has no box`)
    const from = { x: box.width / 2, y: box.height / 2 }
    await this.driver.drag(target, { from, to: { x: from.x + offset.x, y: from.y + offset.y }, steps: 10 })
  }

  // Actions

  clickTrigger(options: ClickOptions = {}) {
    return this.act({
      name: "clickTrigger",
      options,
      run: (interactionType) =>
        this.press({ target: this.trigger, interactionType, delay: options.delay, force: options.force }),
    })
  }

  clickCloseTrigger(options: ClickOptions = {}) {
    return this.act({
      name: "clickCloseTrigger",
      options,
      run: (interactionType) =>
        this.press({ target: this.closeTrigger, interactionType, delay: options.delay, force: options.force }),
    })
  }

  clickMinimizeTrigger(options: ClickOptions = {}) {
    return this.act({
      name: "clickMinimizeTrigger",
      options,
      run: (interactionType) =>
        this.press({ target: this.minimizeTrigger, interactionType, delay: options.delay, force: options.force }),
    })
  }

  clickMaximizeTrigger(options: ClickOptions = {}) {
    return this.act({
      name: "clickMaximizeTrigger",
      options,
      run: (interactionType) =>
        this.press({ target: this.maximizeTrigger, interactionType, delay: options.delay, force: options.force }),
    })
  }

  clickRestoreTrigger(options: ClickOptions = {}) {
    return this.act({
      name: "clickRestoreTrigger",
      options,
      run: (interactionType) =>
        this.press({ target: this.restoreTrigger, interactionType, delay: options.delay, force: options.force }),
    })
  }

  /** Clicks the drag trigger, at `position` when given (clear of the header's buttons) */
  clickDragTrigger(options: ClickOptions = {}) {
    return this.act({
      name: "clickDragTrigger",
      args: options.position ? [{ position: options.position }] : [],
      run: async () => {
        await this.waitFor(this.dragTrigger)
        await this.driver.click(this.dragTrigger, { interactionType: "mouse", position: options.position })
      },
    })
  }

  /** Maximizes from the default stage, restores from any other */
  doubleClickDragTrigger() {
    return this.act({
      name: "doubleClickDragTrigger",
      run: async () => {
        await this.waitFor(this.dragTrigger)
        await this.driver.doubleClick(this.dragTrigger)
      },
    })
  }

  /** Focuses the content, where arrow keys move the panel */
  focusContent() {
    return this.act({
      name: "focusContent",
      run: async () => {
        await this.waitFor(this.content)
        await this.driver.focus(this.content)
      },
    })
  }

  /** Focuses a resize trigger. Only the bottom-right one (`se`) is focusable; arrows, Home and End resize from it */
  focusResizeTrigger(placement: ResizePlacement = "se") {
    return this.act({
      name: "focusResizeTrigger",
      args: placement === "se" ? [] : [placement],
      run: async () => {
        await this.waitFor(this.resizeTrigger(placement))
        await this.driver.focus(this.resizeTrigger(placement))
      },
    })
  }

  /** Drags the panel by its drag trigger, by `offset` px */
  dragDragTrigger(offset: Point) {
    return this.act({ name: "dragDragTrigger", args: [offset], run: () => this.dragBy(this.dragTrigger, offset) })
  }

  /** Resizes the panel from a resize trigger, by `offset` px */
  dragResizeTrigger(placement: ResizePlacement, offset: Point) {
    return this.act({
      name: "dragResizeTrigger",
      args: [placement, offset],
      run: () => this.dragBy(this.resizeTrigger(placement), offset),
    })
  }

  // Grabbers

  async grabIsOpen() {
    return !!(await this.first(this.content))?.visible
  }

  /** The content's box in the viewport, in px */
  async grabContentBox(): Promise<Box> {
    await this.waitFor(this.content)
    const box = await this.driver.box(this.content)
    if (!box) throw new Error("content has no box")
    return box
  }

  // Assertions

  seeContent() {
    return this.see({
      name: "seeContent",
      check: async () => {
        const el = await this.first(this.content)
        return { pass: !!el?.visible, actual: el ? "content is hidden" : "content is not rendered" }
      },
    })
  }

  dontSeeContent() {
    return this.see({
      name: "dontSeeContent",
      check: async () => ({ pass: !(await this.grabIsOpen()), actual: "content is visible" }),
    })
  }

  seeBody() {
    return this.see({
      name: "seeBody",
      check: async () => ({ pass: !!(await this.first(this.body))?.visible, actual: "body is hidden" }),
    })
  }

  dontSeeBody() {
    return this.see({
      name: "dontSeeBody",
      check: async () => ({ pass: !(await this.first(this.body))?.visible, actual: "body is visible" }),
    })
  }

  seeIsMinimized() {
    return this.see({
      name: "seeIsMinimized",
      check: async () => {
        const el = await this.first(this.content)
        return { pass: el?.attrs["data-minimized"] != null, actual: "content is not minimized" }
      },
    })
  }

  dontSeeIsMinimized() {
    return this.see({
      name: "dontSeeIsMinimized",
      check: async () => {
        const el = await this.first(this.content)
        return { pass: !!el && el.attrs["data-minimized"] == null, actual: "content is minimized" }
      },
    })
  }

  seeIsMaximized() {
    return this.see({
      name: "seeIsMaximized",
      check: async () => {
        const el = await this.first(this.content)
        return { pass: el?.attrs["data-maximized"] != null, actual: "content is not maximized" }
      },
    })
  }

  dontSeeIsMaximized() {
    return this.see({
      name: "dontSeeIsMaximized",
      check: async () => {
        const el = await this.first(this.content)
        return { pass: !!el && el.attrs["data-maximized"] == null, actual: "content is maximized" }
      },
    })
  }

  /** Minimized or maximized */
  seeIsStaged() {
    return this.see({
      name: "seeIsStaged",
      check: async () => {
        const el = await this.first(this.content)
        return { pass: el?.attrs["data-staged"] != null, actual: "content is not staged" }
      },
    })
  }

  dontSeeIsStaged() {
    return this.see({
      name: "dontSeeIsStaged",
      check: async () => {
        const el = await this.first(this.content)
        return { pass: !!el && el.attrs["data-staged"] == null, actual: "content is staged" }
      },
    })
  }

  /** The content's top-left corner is at this point in the viewport */
  seeContentPosition(position: Point, options: WithinOptions = {}) {
    const within = options.within ?? 1
    return this.see({
      name: "seeContentPosition",
      args: options.within != null ? [position, { within }] : [position],
      check: async () => {
        const box = await this.driver.box(this.content)
        const pass = !!box && Math.abs(box.x - position.x) <= within && Math.abs(box.y - position.y) <= within
        return { pass, actual: box ? `content is at ${box.x},${box.y}` : "content has no box" }
      },
    })
  }

  seeContentSize(size: Size, options: WithinOptions = {}) {
    const within = options.within ?? 1
    return this.see({
      name: "seeContentSize",
      args: options.within != null ? [size, { within }] : [size],
      check: async () => {
        const box = await this.driver.box(this.content)
        const pass = !!box && Math.abs(box.width - size.width) <= within && Math.abs(box.height - size.height) <= within
        return { pass, actual: box ? `content is ${box.width}x${box.height}` : "content has no box" }
      },
    })
  }

  /** The positioner uses this CSS `position`, from the `strategy` prop */
  seeStrategy(strategy: "fixed" | "absolute") {
    return this.see({
      name: "seeStrategy",
      args: [strategy],
      check: async () => {
        const style = (await this.first(this.positioner))?.attrs.style ?? ""
        return { pass: new RegExp(`position:\\s*${strategy}`).test(style), actual: `style is ${style}` }
      },
    })
  }

  seeTriggerIsFocused() {
    return this.see({
      name: "seeTriggerIsFocused",
      check: async () => ({ pass: !!(await this.first(this.trigger))?.focused, actual: "trigger is not focused" }),
    })
  }

  /** Focus is on the content element itself */
  seeContentIsFocused() {
    return this.see({
      name: "seeContentIsFocused",
      check: async () => ({ pass: !!(await this.first(this.content))?.focused, actual: "content is not focused" }),
    })
  }
}
