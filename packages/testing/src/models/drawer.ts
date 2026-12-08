import { Model, partSelector } from "../model"
import type { ClickOptions, Point, Target } from "../types"

const trigger = partSelector("drawer", "trigger")
const swipeArea = partSelector("drawer", "swipe-area")
const content = partSelector("drawer", "content")

const quote = (value: string) => `"${value.replace(/["\\]/g, "\\$&")}"`

export interface DragGrabberOptions extends Partial<Point> {
  /** Pointer moves between press and release. @default 50 */
  steps?: number | undefined
}

/**
 * Drives a drawer. The root is the trigger, the swipe area, or an element containing them. The content is found
 * through the trigger's `aria-controls`; without a trigger, it and the backdrop are found by the drawer's id, which
 * every part carries in its `data-drawer-*` attribute.
 */
export class DrawerModel extends Model {
  static readonly anchor = `${trigger}, ${swipeArea}`
  readonly component = "Drawer"

  get trigger() {
    return this.find({ from: this.root(), name: "trigger", css: trigger, self: true })
  }

  get swipeArea() {
    return this.find({ from: this.root(), name: "swipeArea", css: swipeArea, self: true })
  }

  /** A part of this drawer anywhere in the document, matched by the id the trigger or swipe area carries */
  private async part(part: string): Promise<Target> {
    const triggerEl = await this.first(this.trigger)
    const from = triggerEl ? this.trigger : this.swipeArea
    const id = triggerEl
      ? triggerEl.attrs["data-drawer-trigger"]
      : (await this.first(from))?.attrs["data-drawer-swipe-area"]
    const css = id == null ? "zag-testing-no-match" : `[data-drawer-${part}=${quote(id)}]`
    return { name: part, locate: { kind: "document", from, css } }
  }

  async content(): Promise<Target> {
    if (await this.first(this.trigger)) return this.controlled({ from: this.trigger, name: "content", css: content })
    return this.part("content")
  }

  backdrop() {
    return this.part("backdrop")
  }

  async grabber(): Promise<Target> {
    return this.find({ from: await this.content(), name: "grabber", css: partSelector("drawer", "grabber") })
  }

  async closeTrigger(): Promise<Target> {
    return this.find({ from: await this.content(), name: "closeTrigger", css: partSelector("drawer", "close-trigger") })
  }

  protected parts() {
    return { trigger: this.trigger, swipeArea: this.swipeArea }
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
      run: async (interactionType) =>
        this.press({ target: await this.closeTrigger(), interactionType, delay: options.delay, force: options.force }),
    })
  }

  clickBackdrop() {
    return this.act({
      name: "clickBackdrop",
      run: async () => {
        const target = await this.backdrop()
        await this.waitFor(target)
        await this.driver.click(target, { interactionType: "mouse" })
      },
    })
  }

  /** Steps to the next snap point: a pointer on the grabber, or Enter on the focused grabber */
  clickGrabber(options: ClickOptions = {}) {
    return this.act({
      name: "clickGrabber",
      options,
      run: async (interactionType) =>
        this.press({ target: await this.grabber(), interactionType, delay: options.delay, force: options.force }),
    })
  }

  focusGrabber() {
    return this.act({
      name: "focusGrabber",
      run: async () => {
        const target = await this.grabber()
        await this.waitFor(target)
        await this.driver.focus(target)
      },
    })
  }

  /** Drags the grabber from its center by `x` / `y` px with a mouse, then releases */
  dragGrabber({ x = 0, y = 0, steps = 50 }: DragGrabberOptions) {
    return this.act({
      name: "dragGrabber",
      args: [{ x, y }],
      run: async () => {
        const target = await this.grabber()
        await this.waitFor(target)
        const box = await this.driver.box(target)
        if (!box) throw new Error(`${target.name} has no box`)
        const from = { x: box.width / 2, y: box.height / 2 }
        await this.driver.drag(target, { from, to: { x: from.x + x, y: from.y + y }, steps })
      },
    })
  }

  // Grabbers

  async grabIsOpen() {
    return !!(await this.first(await this.content()))?.visible
  }

  // Assertions

  seeContent() {
    return this.see({
      name: "seeContent",
      check: async () => {
        const el = await this.first(await this.content())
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

  seeBackdrop() {
    return this.see({
      name: "seeBackdrop",
      check: async () => ({ pass: !!(await this.first(await this.backdrop()))?.visible, actual: "backdrop is hidden" }),
    })
  }

  dontSeeBackdrop() {
    return this.see({
      name: "dontSeeBackdrop",
      check: async () => ({ pass: !(await this.first(await this.backdrop()))?.visible, actual: "backdrop is visible" }),
    })
  }

  seeTriggerIsFocused() {
    return this.see({
      name: "seeTriggerIsFocused",
      check: async () => {
        const el = await this.first(this.trigger)
        return { pass: !!el?.focused, actual: el ? "trigger is not focused" : "trigger is not rendered" }
      },
    })
  }

  seeContentIsFocused() {
    return this.see({
      name: "seeContentIsFocused",
      check: async () => {
        const el = await this.first(await this.content())
        return { pass: !!el?.focused, actual: el ? "content is not focused" : "content is not rendered" }
      },
    })
  }

  /** The content and the grabber are at this snap point, as their `data-snap-point` says */
  seeSnapPoint(value: string) {
    return this.see({
      name: "seeSnapPoint",
      args: [value],
      check: async () => {
        const [el, grabber] = await Promise.all([this.content(), this.grabber()])
        const [contentEl, grabberEl] = await Promise.all([this.first(el), this.first(grabber)])
        const actual = [contentEl?.attrs["data-snap-point"], grabberEl?.attrs["data-snap-point"]]
        return { pass: actual.every((point) => point === value), actual: `data-snap-point=${actual.join(",")}` }
      },
    })
  }

  /** The grabber is a button with this name, as it is when there are snap points to step through */
  seeGrabberIsButton(label: string) {
    return this.see({
      name: "seeGrabberIsButton",
      args: [label],
      check: async () => {
        const el = await this.first(await this.grabber())
        return {
          pass: el?.role === "button" && el.name === label,
          actual: `role=${el?.role ?? null} name=${JSON.stringify(el?.name ?? null)}`,
        }
      },
    })
  }

  /** The direction that dismisses the drawer, from the content's `data-swipe-direction`: `up`, `down`, `left`, `right` */
  seeSwipeDirection(direction: string) {
    return this.see({
      name: "seeSwipeDirection",
      args: [direction],
      check: async () => {
        const actual = (await this.first(await this.content()))?.attrs["data-swipe-direction"]
        return { pass: actual === direction, actual: `data-swipe-direction=${actual}` }
      },
    })
  }
}
