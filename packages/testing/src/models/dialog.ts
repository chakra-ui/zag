import { Model, partSelector } from "../model"
import type { ClickOptions } from "../types"

const trigger = partSelector("dialog", "trigger")
const content = partSelector("dialog", "content")
const closeTrigger = partSelector("dialog", "close-trigger")
const title = partSelector("dialog", "title")
const description = partSelector("dialog", "description")

/** Leaves out the parts of dialogs nested inside this one */
const skipNested = (css: string) => `${css}:not(:scope ${content} *)`

/** How far outside the content the pointer goes, in px */
const OUTSIDE_OFFSET = 20

export interface TriggerOptions {
  /** The trigger's `value`, when several triggers share one dialog */
  value?: string | undefined
}

const byValue = (css: string, value: string | undefined) =>
  value == null ? css : `${css}[data-value="${value.replace(/["\\]/g, "\\$&")}"]`

const partName = (name: string, { value }: TriggerOptions) => (value == null ? name : `${name}(${value})`)

const valueArgs = ({ value }: TriggerOptions) => (value == null ? [] : [{ value }])

/**
 * Drives a dialog through its trigger. The root is a trigger, or an element containing the triggers; the content is
 * found through the trigger's `aria-controls`, so portals don't matter. For a dialog without a trigger, the root is
 * the content.
 */
export class DialogModel extends Model {
  static readonly anchor = trigger
  readonly component = "Dialog"

  /** The trigger with this `value`, or the only trigger */
  trigger(options: TriggerOptions = {}) {
    const css = byValue(trigger, options.value)
    return this.find({ from: this.root(), name: partName("trigger", options), css, self: true })
  }

  /** The content the trigger with this `value` controls, or the root of a dialog without a trigger */
  content(options: TriggerOptions = {}) {
    const name = partName("content", options)
    return this.firstOf({
      name,
      targets: [
        this.controlled({ from: this.trigger(options), name, css: content }),
        this.find({ from: this.root(), name, css: content, self: true }),
      ],
    })
  }

  get closeTrigger() {
    return this.find({ from: this.content(), name: "closeTrigger", css: skipNested(closeTrigger) })
  }

  get title() {
    return this.find({ from: this.content(), name: "title", css: skipNested(title) })
  }

  get description() {
    return this.find({ from: this.content(), name: "description", css: skipNested(description) })
  }

  protected parts() {
    return { trigger: this.trigger(), content: this.content(), closeTrigger: this.closeTrigger }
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

  clickCloseTrigger(options: ClickOptions = {}) {
    return this.act({
      name: "clickCloseTrigger",
      options,
      run: (interactionType) =>
        this.press({ target: this.closeTrigger, interactionType, delay: options.delay, force: options.force }),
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

  /** Presses the content's center and leaves the pointer down, until `releasePointer` */
  pressContent() {
    return this.act({
      name: "pressContent",
      run: async () => {
        const target = this.content()
        await this.waitFor(target)
        await this.driver.movePointerTo(target)
        await this.driver.pressPointer()
      },
    })
  }

  /** Moves the pointer just outside the content, beside its top-left corner */
  movePointerOutside() {
    return this.act({
      name: "movePointerOutside",
      run: async () => {
        const target = this.content()
        await this.waitFor(target)
        await this.driver.movePointerTo(target, { position: { x: -OUTSIDE_OFFSET, y: OUTSIDE_OFFSET } })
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
      check: async () => {
        const el = await this.first(this.content(options))
        return { pass: !el?.visible, actual: "content is visible" }
      },
    })
  }

  /** The content contains this text */
  seeInContent(text: string) {
    return this.see({
      name: "seeInContent",
      args: [text],
      check: async () => {
        const el = await this.first(this.content())
        return { pass: !!el?.text.includes(text), actual: `content text is ${JSON.stringify(el?.text ?? null)}` }
      },
    })
  }

  /** The content is named by its title part and described by its description part */
  seeContentIsLabelled() {
    return this.see({
      name: "seeContentIsLabelled",
      check: async () => {
        const el = await this.first(this.content())
        const titleEl = await this.first(this.title)
        const descriptionEl = await this.first(this.description)

        const labelled = !!titleEl?.attrs.id && el?.attrs["aria-labelledby"] === titleEl.attrs.id
        const described = !!descriptionEl?.attrs.id && el?.attrs["aria-describedby"] === descriptionEl.attrs.id
        return {
          pass: labelled && described,
          actual: `aria-labelledby=${el?.attrs["aria-labelledby"]} aria-describedby=${el?.attrs["aria-describedby"]}`,
        }
      },
    })
  }

  /** The content is a `dialog` or an `alertdialog` */
  seeContentRole(role: "dialog" | "alertdialog") {
    return this.see({
      name: "seeContentRole",
      args: [role],
      check: async () => {
        const el = await this.first(this.content())
        return { pass: el?.attrs.role === role, actual: `role is ${JSON.stringify(el?.attrs.role ?? null)}` }
      },
    })
  }

  /** With several triggers, this one is the dialog's current trigger */
  seeTriggerIsCurrent(options: TriggerOptions = {}) {
    return this.see({
      name: "seeTriggerIsCurrent",
      args: valueArgs(options),
      check: async () => {
        const el = await this.first(this.trigger(options))
        return { pass: el?.attrs["data-current"] != null, actual: "trigger is not current" }
      },
    })
  }

  dontSeeTriggerIsCurrent(options: TriggerOptions = {}) {
    return this.see({
      name: "dontSeeTriggerIsCurrent",
      args: valueArgs(options),
      check: async () => {
        const el = await this.first(this.trigger(options))
        return { pass: el?.attrs["data-current"] == null, actual: "trigger is current" }
      },
    })
  }

  /** The trigger says the dialog it opened is open */
  seeTriggerIsExpanded(options: TriggerOptions = {}) {
    return this.see({
      name: "seeTriggerIsExpanded",
      args: valueArgs(options),
      check: async () => {
        const el = await this.first(this.trigger(options))
        return { pass: el?.attrs["aria-expanded"] === "true", actual: "trigger is not expanded" }
      },
    })
  }

  dontSeeTriggerIsExpanded(options: TriggerOptions = {}) {
    return this.see({
      name: "dontSeeTriggerIsExpanded",
      args: valueArgs(options),
      check: async () => {
        const el = await this.first(this.trigger(options))
        return { pass: el?.attrs["aria-expanded"] !== "true", actual: "trigger is expanded" }
      },
    })
  }

  seeTriggerIsFocused(options: TriggerOptions = {}) {
    return this.see({
      name: "seeTriggerIsFocused",
      args: valueArgs(options),
      check: async () => {
        const el = await this.first(this.trigger(options))
        return { pass: !!el?.focused, actual: "trigger is not focused" }
      },
    })
  }

  dontSeeTriggerIsFocused(options: TriggerOptions = {}) {
    return this.see({
      name: "dontSeeTriggerIsFocused",
      args: valueArgs(options),
      check: async () => {
        const el = await this.first(this.trigger(options))
        return { pass: !el?.focused, actual: "trigger is focused" }
      },
    })
  }

  seeCloseTriggerIsFocused() {
    return this.see({
      name: "seeCloseTriggerIsFocused",
      check: async () => {
        const el = await this.first(this.closeTrigger)
        return { pass: !!el?.focused, actual: el ? "close trigger is not focused" : "close trigger is not rendered" }
      },
    })
  }

  /** Focus is on the content element itself */
  seeContentIsFocused(options: TriggerOptions = {}) {
    return this.see({
      name: "seeContentIsFocused",
      args: valueArgs(options),
      check: async () => {
        const el = await this.first(this.content(options))
        return {
          pass: !!el?.focused,
          actual: el?.focusWithin ? "focus is inside the content" : "content is not focused",
        }
      },
    })
  }

  /** Focus is on the content or an element inside it */
  seeFocusInside() {
    return this.see({
      name: "seeFocusInside",
      check: async () => {
        const el = await this.first(this.content())
        return { pass: !!el?.focusWithin, actual: "focus is outside the content" }
      },
    })
  }

  dontSeeFocusInside() {
    return this.see({
      name: "dontSeeFocusInside",
      check: async () => {
        const el = await this.first(this.content())
        return { pass: !el?.focusWithin, actual: "focus is inside the content" }
      },
    })
  }
}
