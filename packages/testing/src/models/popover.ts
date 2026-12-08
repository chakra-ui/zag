import { Model, partSelector } from "../model"
import type { ClickOptions } from "../types"

const trigger = partSelector("popover", "trigger")
const content = partSelector("popover", "content")

export interface TriggerOptions {
  /** The trigger's `value`, when several triggers share one popover */
  value?: string | undefined
}

/**
 * Drives a popover through its trigger. The root is a trigger, or an element containing the triggers; the content is
 * found through the trigger's `aria-controls`, so portals don't matter.
 */
export class PopoverModel extends Model {
  static readonly anchor = trigger
  readonly component = "Popover"

  /** The trigger with this `value`, or the only trigger */
  trigger({ value }: TriggerOptions = {}) {
    const css = value == null ? trigger : `${trigger}[data-value="${value.replace(/"/g, '\\"')}"]`
    return this.find({ from: this.root(), name: value == null ? "trigger" : `trigger(${value})`, css, self: true })
  }

  /** The content the trigger with this `value` controls, or the only trigger's */
  content(options: TriggerOptions = {}) {
    const name = options.value == null ? "content" : `content(${options.value})`
    return this.controlled({ from: this.trigger(options), name, css: content })
  }

  get positioner() {
    return this.closest({ from: this.content(), name: "positioner", css: partSelector("popover", "positioner") })
  }

  get closeTrigger() {
    return this.find({ from: this.content(), name: "closeTrigger", css: partSelector("popover", "close-trigger") })
  }

  get title() {
    return this.find({ from: this.content(), name: "title", css: partSelector("popover", "title") })
  }

  get description() {
    return this.find({ from: this.content(), name: "description", css: partSelector("popover", "description") })
  }

  protected parts() {
    return { trigger: this.trigger(), content: this.content(), positioner: this.positioner }
  }

  // Actions

  /** Opens or closes: a pointer on the trigger, or Enter on the focused trigger */
  clickTrigger(options: ClickOptions & TriggerOptions = {}) {
    return this.act({
      name: "clickTrigger",
      args: options.value != null ? [{ value: options.value }] : [],
      options,
      run: (interactionType) =>
        this.press({ target: this.trigger(options), interactionType, delay: options.delay, force: options.force }),
    })
  }

  focusTrigger(options: TriggerOptions = {}) {
    return this.act({
      name: "focusTrigger",
      args: options.value != null ? [{ value: options.value }] : [],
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

  // Grabbers

  async grabIsOpen(options: TriggerOptions = {}) {
    return !!(await this.first(this.content(options)))?.visible
  }

  // Assertions

  seeContent(options: TriggerOptions = {}) {
    return this.see({
      name: "seeContent",
      args: options.value != null ? [{ value: options.value }] : [],
      check: async () => {
        const el = await this.first(this.content(options))
        return { pass: !!el?.visible, actual: el ? "content is hidden" : "content is not rendered" }
      },
    })
  }

  dontSeeContent(options: TriggerOptions = {}) {
    return this.see({
      name: "dontSeeContent",
      args: options.value != null ? [{ value: options.value }] : [],
      check: async () => ({ pass: !(await this.grabIsOpen(options)), actual: "content is visible" }),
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

  seeTriggerIsFocused(options: TriggerOptions = {}) {
    return this.see({
      name: "seeTriggerIsFocused",
      args: options.value != null ? [{ value: options.value }] : [],
      check: async () => {
        const el = await this.first(this.trigger(options))
        return { pass: !!el?.focused, actual: el ? "trigger is not focused" : "trigger is not rendered" }
      },
    })
  }

  /** Focus is on the content element itself */
  seeContentIsFocused(options: TriggerOptions = {}) {
    return this.see({
      name: "seeContentIsFocused",
      args: options.value != null ? [{ value: options.value }] : [],
      check: async () => {
        const el = await this.first(this.content(options))
        return {
          pass: !!el?.focused,
          actual: el?.focusWithin ? "focus is inside the content" : "content is not focused",
        }
      },
    })
  }

  /** Focus is on the content or inside it */
  seeFocusInside() {
    return this.see({
      name: "seeFocusInside",
      check: async () => ({ pass: !!(await this.first(this.content()))?.focusWithin, actual: "focus is outside" }),
    })
  }

  dontSeeFocusInside() {
    return this.see({
      name: "dontSeeFocusInside",
      check: async () => ({ pass: !(await this.first(this.content()))?.focusWithin, actual: "focus is inside" }),
    })
  }

  /** The content is named by its title part and described by its description part */
  seeContentIsLabelled() {
    return this.see({
      name: "seeContentIsLabelled",
      check: async () => {
        const [el, title, description] = await Promise.all([
          this.first(this.content()),
          this.first(this.title),
          this.first(this.description),
        ])
        const labelled = !!title?.attrs.id && el?.attrs["aria-labelledby"] === title.attrs.id
        const described = !!description?.attrs.id && el?.attrs["aria-describedby"] === description.attrs.id
        return {
          pass: labelled && described,
          actual: `aria-labelledby=${el?.attrs["aria-labelledby"]} aria-describedby=${el?.attrs["aria-describedby"]}`,
        }
      },
    })
  }

  /** The positioner is moving between triggers */
  seePositionerIsTransitioning() {
    return this.see({
      name: "seePositionerIsTransitioning",
      check: async () => {
        const el = await this.first(this.positioner)
        return { pass: el?.attrs["data-transitioning"] != null, actual: "positioner is not transitioning" }
      },
    })
  }

  dontSeePositionerIsTransitioning() {
    return this.see({
      name: "dontSeePositionerIsTransitioning",
      check: async () => {
        const el = await this.first(this.positioner)
        return { pass: el?.attrs["data-transitioning"] == null, actual: "positioner is transitioning" }
      },
    })
  }
}
