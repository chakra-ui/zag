import { Model, partSelector } from "../model"
import type { ClickOptions, Point } from "../types"

const trigger = partSelector("drawer", "trigger")
const swipeArea = partSelector("drawer", "swipe-area")
const content = partSelector("drawer", "content")

export interface TriggerOptions {
  /** The trigger's `value`, when several triggers share one drawer */
  value?: string | undefined
}

const byValue = (css: string, value: string | undefined) =>
  value == null ? css : `${css}[data-value="${value.replace(/["\\]/g, "\\$&")}"]`

const partName = (name: string, { value }: TriggerOptions) => (value == null ? name : `${name}(${value})`)

const valueArgs = ({ value }: TriggerOptions) => (value == null ? [] : [{ value }])

export interface DragGrabberOptions extends Partial<Point> {
  /** Pointer moves between press and release. @default 50 */
  steps?: number | undefined
}

/**
 * Drives a drawer. The root is a trigger, the swipe area, or an element containing them. The content is found
 * through the trigger's `aria-controls`; without a trigger, it and the backdrop are found by the drawer's id, which
 * every part carries in its `data-drawer-*` attribute.
 */
export class DrawerModel extends Model {
  static readonly anchor = `${trigger}, ${swipeArea}`
  readonly component = "Drawer"

  /** The trigger with this `value`, or the only trigger */
  trigger(options: TriggerOptions = {}) {
    const css = byValue(trigger, options.value)
    return this.find({ from: this.root(), name: partName("trigger", options), css, self: true })
  }

  get swipeArea() {
    return this.find({ from: this.root(), name: "swipeArea", css: swipeArea, self: true })
  }

  /** The content the trigger with this `value` controls, or the swipe area's */
  content(options: TriggerOptions = {}) {
    const name = partName("content", options)
    return this.firstOf({
      name,
      targets: [
        this.controlled({ from: this.trigger(options), name, css: content }),
        this.sameId({ from: this.swipeArea, fromAttr: "data-drawer-swipe-area", name, attr: "data-drawer-content" }),
      ],
    })
  }

  get backdrop() {
    const name = "backdrop"
    const attr = "data-drawer-backdrop"
    return this.firstOf({
      name,
      targets: [
        this.sameId({ from: this.trigger(), fromAttr: "data-drawer-trigger", name, attr }),
        this.sameId({ from: this.swipeArea, fromAttr: "data-drawer-swipe-area", name, attr }),
      ],
    })
  }

  get grabber() {
    return this.find({ from: this.content(), name: "grabber", css: partSelector("drawer", "grabber") })
  }

  get closeTrigger() {
    return this.find({ from: this.content(), name: "closeTrigger", css: partSelector("drawer", "close-trigger") })
  }

  protected parts() {
    return { trigger: this.trigger(), swipeArea: this.swipeArea, content: this.content() }
  }

  // Actions

  clickTrigger(options: ClickOptions & TriggerOptions = {}) {
    return this.act({
      name: "clickTrigger",
      args: valueArgs(options),
      options,
      run: (interactionType) =>
        this.press({ target: this.trigger(options), interactionType, delay: options.delay, force: options.force }),
    })
  }

  focusTrigger(options: TriggerOptions = {}) {
    return this.act({
      name: "focusTrigger",
      args: valueArgs(options),
      run: async () => {
        await this.waitFor(this.trigger(options))
        await this.driver.focus(this.trigger(options))
      },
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

  clickBackdrop() {
    return this.act({
      name: "clickBackdrop",
      run: async () => {
        const target = this.backdrop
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
      run: (interactionType) =>
        this.press({ target: this.grabber, interactionType, delay: options.delay, force: options.force }),
    })
  }

  focusGrabber() {
    return this.act({
      name: "focusGrabber",
      run: async () => {
        const target = this.grabber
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
        const target = this.grabber
        await this.waitFor(target)
        const box = await this.driver.box(target)
        if (!box) throw new Error(`${target.name} has no box`)
        const from = { x: box.width / 2, y: box.height / 2 }
        await this.driver.drag(target, { from, to: { x: from.x + x, y: from.y + y }, steps })
      },
    })
  }

  // Grabbers

  async grabIsOpen(options: TriggerOptions = {}) {
    return !!(await this.first(this.content(options)))?.visible
  }

  // Assertions

  seeContent(options: TriggerOptions = {}) {
    return this.see({
      name: "seeContent",
      args: valueArgs(options),
      check: async () => {
        const el = await this.first(this.content(options))
        return { pass: !!el?.visible, actual: el ? "content is hidden" : "content is not rendered" }
      },
    })
  }

  dontSeeContent(options: TriggerOptions = {}) {
    return this.see({
      name: "dontSeeContent",
      args: valueArgs(options),
      check: async () => ({ pass: !(await this.grabIsOpen(options)), actual: "content is visible" }),
    })
  }

  seeBackdrop() {
    return this.see({
      name: "seeBackdrop",
      check: async () => ({ pass: !!(await this.first(this.backdrop))?.visible, actual: "backdrop is hidden" }),
    })
  }

  dontSeeBackdrop() {
    return this.see({
      name: "dontSeeBackdrop",
      check: async () => ({ pass: !(await this.first(this.backdrop))?.visible, actual: "backdrop is visible" }),
    })
  }

  seeTriggerIsFocused(options: TriggerOptions = {}) {
    return this.see({
      name: "seeTriggerIsFocused",
      args: valueArgs(options),
      check: async () => {
        const el = await this.first(this.trigger(options))
        return { pass: !!el?.focused, actual: el ? "trigger is not focused" : "trigger is not rendered" }
      },
    })
  }

  seeContentIsFocused(options: TriggerOptions = {}) {
    return this.see({
      name: "seeContentIsFocused",
      args: valueArgs(options),
      check: async () => {
        const el = await this.first(this.content(options))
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
        const contentEl = await this.first(this.content())
        const grabberEl = await this.first(this.grabber)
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
        const el = await this.first(this.grabber)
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
        const actual = (await this.first(this.content()))?.attrs["data-swipe-direction"]
        return { pass: actual === direction, actual: `data-swipe-direction=${actual}` }
      },
    })
  }
}
