import { Model, partSelector } from "../model"
import type { Box, ClickOptions, ElementSnapshot, Point, TextMatch, TextMatchOptions } from "../types"

const group = partSelector("toast", "group")
const toast = partSelector("toast", "root")

export interface ToastOptions {
  /** The toast's position in the group, in DOM order. @default 0 */
  index?: number | undefined
}

export interface DragToastOptions extends ToastOptions {
  /** Pointer moves between press and release; fewer, faster moves make a flick. @default 10 */
  steps?: number | undefined
}

export type SwipeDirection = "up" | "down" | "left" | "right"

/** Drives a toast group: the region its toasts render in. Toasts are picked by their position in the group */
export class ToastModel extends Model {
  static readonly anchor = group
  readonly component = "Toast"

  get group() {
    return this.find({ from: this.root(), name: "group", css: group, self: true })
  }

  get toasts() {
    return this.find({ from: this.group, name: "toasts", css: toast })
  }

  toast(options: ToastOptions = {}) {
    const index = options.index ?? 0
    return this.find({ from: this.group, name: `toast(${index})`, css: `${toast}:nth-child(${index + 1} of ${toast})` })
  }

  title(options: ToastOptions = {}) {
    return this.find({ from: this.toast(options), name: "title", css: partSelector("toast", "title") })
  }

  description(options: ToastOptions = {}) {
    return this.find({ from: this.toast(options), name: "description", css: partSelector("toast", "description") })
  }

  closeTrigger(options: ToastOptions = {}) {
    return this.find({ from: this.toast(options), name: "closeTrigger", css: partSelector("toast", "close-trigger") })
  }

  actionTrigger(options: ToastOptions = {}) {
    return this.find({ from: this.toast(options), name: "actionTrigger", css: partSelector("toast", "action-trigger") })
  }

  protected parts() {
    return { group: this.group, toasts: this.toasts }
  }

  private indexArgs(options: ToastOptions) {
    return options.index ? [{ index: options.index }] : []
  }

  // Actions

  clickCloseTrigger(options: ClickOptions & ToastOptions = {}) {
    return this.act({
      name: "clickCloseTrigger",
      args: this.indexArgs(options),
      options,
      run: (interactionType) =>
        this.press({ target: this.closeTrigger(options), interactionType, delay: options.delay, force: options.force }),
    })
  }

  /** Presses a toast's title, which moves focus into the toast */
  clickTitle(options: ClickOptions & ToastOptions = {}) {
    return this.act({
      name: "clickTitle",
      args: this.indexArgs(options),
      options,
      run: (interactionType) =>
        this.press({ target: this.title(options), interactionType, delay: options.delay, force: options.force }),
    })
  }

  hoverCloseTrigger(options: ToastOptions = {}) {
    return this.act({
      name: "hoverCloseTrigger",
      args: this.indexArgs(options),
      run: async () => {
        await this.waitFor(this.closeTrigger(options))
        await this.driver.hover(this.closeTrigger(options))
      },
    })
  }

  /** Clicks the toast's action button, like "Undo" */
  clickActionTrigger(options: ClickOptions & ToastOptions = {}) {
    return this.act({
      name: "clickActionTrigger",
      args: this.indexArgs(options),
      options,
      run: (interactionType) =>
        this.press({
          target: this.actionTrigger(options),
          interactionType,
          delay: options.delay,
          force: options.force,
        }),
    })
  }

  /** Hovers a toast, which pauses the group and expands an overlapping stack */
  hoverToast(options: ToastOptions = {}) {
    return this.act({
      name: "hoverToast",
      args: this.indexArgs(options),
      run: async () => {
        await this.waitFor(this.toast(options))
        await this.driver.hover(this.toast(options))
      },
    })
  }

  focusToast(options: ToastOptions = {}) {
    return this.act({
      name: "focusToast",
      args: this.indexArgs(options),
      run: async () => {
        await this.waitFor(this.toast(options))
        await this.driver.focus(this.toast(options))
      },
    })
  }

  /** Drags a toast by `offset` px with the mouse, pressing left of center to stay off its buttons */
  dragToast(offset: Partial<Point>, options: DragToastOptions = {}) {
    return this.act({
      name: "dragToast",
      args: options.index || options.steps ? [offset, options] : [offset],
      run: async () => {
        const target = this.toast(options)
        await this.waitFor(target)
        // Hovering first waits for the enter animation to end
        await this.driver.hover(target)
        const box = await this.driver.box(target)
        if (!box) throw new Error("toast has no box")
        const from = { x: box.width * 0.3, y: box.height / 2 }
        const to = { x: from.x + (offset.x ?? 0), y: from.y + (offset.y ?? 0) }
        await this.driver.drag(target, { from, to, steps: options.steps ?? 10 })
      },
    })
  }

  // Grabbers

  async grabNumberOfToasts() {
    return (await this.driver.snapshot(this.toasts)).length
  }

  async grabToastBox(options: ToastOptions = {}): Promise<Box | null> {
    return this.driver.box(this.toast(options))
  }

  /** How far the toast is dragged from its resting place, in px */
  async grabSwipeOffset(options: ToastOptions = {}): Promise<Point> {
    const style = (await this.first(this.toast(options)))?.attrs.style ?? ""
    const read = (name: string) => Number.parseFloat(new RegExp(`${name}:\\s*(-?[\\d.]+)px`).exec(style)?.[1] ?? "0")
    return { x: read("--swipe-x"), y: read("--swipe-y") }
  }

  // Assertions

  seeNumberOfToasts(count: number) {
    return this.see({
      name: "seeNumberOfToasts",
      args: [count],
      check: async () => {
        const actual = await this.grabNumberOfToasts()
        return { pass: actual === count, actual: `${actual} toasts` }
      },
    })
  }

  /** A visible toast contains this text */
  seeToast(text: TextMatch, options: TextMatchOptions = {}) {
    return this.see({
      name: "seeToast",
      args: [text],
      check: async () => {
        const target = this.find({ from: this.group, name: "toast", css: toast, text, exact: options.exact })
        return { pass: !!(await this.first(target))?.visible, actual: "no visible toast has this text" }
      },
    })
  }

  dontSeeToast(text: TextMatch, options: TextMatchOptions = {}) {
    return this.see({
      name: "dontSeeToast",
      args: [text],
      check: async () => {
        const target = this.find({ from: this.group, name: "toast", css: toast, text, exact: options.exact })
        return { pass: !(await this.first(target))?.visible, actual: "a toast with this text is visible" }
      },
    })
  }

  /** Each toast's text contains the matching entry, in order, and there are no others */
  seeToastTexts(texts: string[]) {
    return this.see({
      name: "seeToastTexts",
      args: [texts],
      check: async () => {
        const actual = (await this.driver.snapshot(this.toasts)).map((el) => el.text)
        const pass = actual.length === texts.length && texts.every((text, i) => actual[i].includes(text))
        return { pass, actual: `toast texts are ${JSON.stringify(actual)}` }
      },
    })
  }

  /** `success`, `error`, `warning`, `info`, `loading` */
  seeToastType(type: string, options: ToastOptions = {}) {
    return this.see({
      name: "seeToastType",
      args: [type, ...this.indexArgs(options)],
      check: async () => {
        const actual = (await this.first(this.toast(options)))?.attrs["data-type"]
        return { pass: actual === type, actual: `type is ${actual}` }
      },
    })
  }

  /** The toast's accessible name, from its title */
  seeToastName(name: string, options: ToastOptions = {}) {
    return this.see({
      name: "seeToastName",
      args: [name, ...this.indexArgs(options)],
      check: async () => {
        const actual = (await this.first(this.toast(options)))?.name
        return { pass: actual === name, actual: `name is ${JSON.stringify(actual)}` }
      },
    })
  }

  /** The toast is described by its description part, with this text. An empty string means it has no description */
  seeToastDescription(text: string, options: ToastOptions = {}) {
    return this.see({
      name: "seeToastDescription",
      args: [text, ...this.indexArgs(options)],
      check: async () => {
        const [el, description] = await Promise.all([
          this.first(this.toast(options)),
          this.first(this.description(options)),
        ])
        const describedBy = el?.attrs["aria-describedby"]
        if (text === "") return { pass: !!el && describedBy == null, actual: `aria-describedby is ${describedBy}` }
        const pass = !!description?.attrs.id && describedBy === description.attrs.id && description.text === text
        return {
          pass,
          actual: `aria-describedby is ${describedBy}, description is ${JSON.stringify(description?.text)}`,
        }
      },
    })
  }

  /** The title renders and names the toast */
  seeTitle(options: ToastOptions = {}) {
    return this.see({
      name: "seeTitle",
      args: this.indexArgs(options),
      check: async () => {
        const [el, title] = await Promise.all([this.first(this.toast(options)), this.first(this.title(options))])
        const pass = !!title?.attrs.id && el?.attrs["aria-labelledby"] === title.attrs.id
        return { pass, actual: `aria-labelledby is ${el?.attrs["aria-labelledby"]}` }
      },
    })
  }

  /** No title renders, and nothing points to one */
  dontSeeTitle(options: ToastOptions = {}) {
    return this.see({
      name: "dontSeeTitle",
      args: this.indexArgs(options),
      check: async () => {
        const [el, title] = await Promise.all([this.first(this.toast(options)), this.first(this.title(options))])
        const pass = !!el && !title && el.attrs["aria-labelledby"] == null
        return { pass, actual: title ? "title renders" : `aria-labelledby is ${el?.attrs["aria-labelledby"]}` }
      },
    })
  }

  /** The description renders and describes the toast */
  seeDescription(options: ToastOptions = {}) {
    return this.see({
      name: "seeDescription",
      args: this.indexArgs(options),
      check: async () => {
        const [el, description] = await Promise.all([
          this.first(this.toast(options)),
          this.first(this.description(options)),
        ])
        const pass = !!description?.attrs.id && el?.attrs["aria-describedby"] === description.attrs.id
        return { pass, actual: `aria-describedby is ${el?.attrs["aria-describedby"]}` }
      },
    })
  }

  /** No description renders, and nothing points to one */
  dontSeeDescription(options: ToastOptions = {}) {
    return this.see({
      name: "dontSeeDescription",
      args: this.indexArgs(options),
      check: async () => {
        const [el, description] = await Promise.all([
          this.first(this.toast(options)),
          this.first(this.description(options)),
        ])
        const pass = !!el && !description && el.attrs["aria-describedby"] == null
        return {
          pass,
          actual: description ? "description renders" : `aria-describedby is ${el?.attrs["aria-describedby"]}`,
        }
      },
    })
  }

  /** Every toast is laid out in full: the stack is expanded, or the group lists them */
  seeToastsAreStacked() {
    return this.see({
      name: "seeToastsAreStacked",
      check: () => this.everyToast((el) => el.attrs["data-stack"] != null, "a toast is not stacked"),
    })
  }

  /** Every toast overlaps the frontmost one: the stack is collapsed */
  dontSeeToastsAreStacked() {
    return this.see({
      name: "dontSeeToastsAreStacked",
      check: () => this.everyToast((el) => el.attrs["data-overlap"] != null, "a toast is stacked"),
    })
  }

  /** Every toast's timer is paused */
  seeToastsArePaused() {
    return this.see({
      name: "seeToastsArePaused",
      check: () => this.everyToast((el) => el.attrs["data-paused"] != null, "a toast is running"),
    })
  }

  /** No toast is paused. Passes with no toasts */
  dontSeeToastsArePaused() {
    return this.see({
      name: "dontSeeToastsArePaused",
      check: async () => {
        const toasts = await this.driver.snapshot(this.toasts)
        return { pass: toasts.every((el) => el.attrs["data-paused"] == null), actual: "a toast is paused" }
      },
    })
  }

  seeGroupIsFocused() {
    return this.see({
      name: "seeGroupIsFocused",
      check: async () => ({ pass: !!(await this.first(this.group))?.focused, actual: "group is not focused" }),
    })
  }

  seeToastIsFocused(options: ToastOptions = {}) {
    return this.see({
      name: "seeToastIsFocused",
      args: this.indexArgs(options),
      check: async () => ({ pass: !!(await this.first(this.toast(options)))?.focused, actual: "toast is not focused" }),
    })
  }

  /** The toast is being dragged */
  seeToastIsSwiping(options: ToastOptions = {}) {
    return this.see({
      name: "seeToastIsSwiping",
      args: this.indexArgs(options),
      check: async () => {
        const el = await this.first(this.toast(options))
        return { pass: el?.attrs["data-swiping"] != null, actual: "toast is not swiping" }
      },
    })
  }

  dontSeeToastIsSwiping(options: ToastOptions = {}) {
    return this.see({
      name: "dontSeeToastIsSwiping",
      args: this.indexArgs(options),
      check: async () => {
        const el = await this.first(this.toast(options))
        return { pass: !!el && el.attrs["data-swiping"] == null, actual: "toast is swiping" }
      },
    })
  }

  seeSwipeDirection(direction: SwipeDirection, options: ToastOptions = {}) {
    return this.see({
      name: "seeSwipeDirection",
      args: [direction, ...this.indexArgs(options)],
      check: async () => {
        const actual = (await this.first(this.toast(options)))?.attrs["data-swipe-direction"]
        return { pass: actual === direction, actual: `swipe direction is ${actual}` }
      },
    })
  }

  /** The toast is open and back in its resting place, with no swipe in progress */
  seeToastIsAtRest(options: ToastOptions = {}) {
    return this.see({
      name: "seeToastIsAtRest",
      args: this.indexArgs(options),
      check: async () => {
        const el = await this.first(this.toast(options))
        const offset = await this.grabSwipeOffset(options)
        const pass =
          el?.attrs["data-state"] === "open" &&
          el.attrs["data-swiping"] == null &&
          el.attrs["data-swipe-direction"] == null &&
          offset.x === 0 &&
          offset.y === 0
        return { pass, actual: `data-state=${el?.attrs["data-state"]} swipe offset ${JSON.stringify(offset)}` }
      },
    })
  }

  private async everyToast(test: (el: ElementSnapshot) => boolean, actual: string) {
    const toasts = await this.driver.snapshot(this.toasts)
    return { pass: toasts.length > 0 && !!toasts[0].visible && toasts.every(test), actual }
  }
}
