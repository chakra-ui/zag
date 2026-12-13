import { Model, partSelector } from "../model"
import type { ClickOptions, Target } from "../types"

const trigger = partSelector("tooltip", "trigger")

const quote = (value: string) => `"${value.replace(/["\\]/g, "\\$&")}"`

export interface TriggerOptions {
  /** The trigger's `value`, when several triggers share one tooltip */
  value?: string | undefined
}

const valueArgs = (options: TriggerOptions) => (options.value != null ? [{ value: options.value }] : [])

/**
 * Drives a tooltip through its trigger. The root is a trigger, or an element containing the triggers. The trigger only
 * points at the content while open, so the content and the other portalled parts are found by the tooltip's id, which
 * every part carries in its `data-tooltip-*` attribute.
 */
export class TooltipModel extends Model {
  static readonly anchor = trigger
  readonly component = "Tooltip"

  /** The trigger with this `value`, or the only trigger */
  trigger({ value }: TriggerOptions = {}) {
    const css = value == null ? trigger : `${trigger}[data-value=${quote(value)}]`
    return this.find({ from: this.root(), name: value == null ? "trigger" : `trigger(${value})`, css, self: true })
  }

  /** A part of this tooltip anywhere in the document, matched by the id its trigger carries */
  private async part(part: string, { name, value }: { name: string; value?: string | undefined }): Promise<Target> {
    const from = this.trigger()
    const id = (await this.first(from))?.attrs["data-tooltip-trigger"]
    if (id == null) return { name, locate: { kind: "document", from, css: "zag-testing-no-match" } }
    const byValue = value == null ? "" : `[data-value=${quote(value)}]`
    const css = `[data-tooltip-${part}=${quote(id)}]${byValue}`
    return { name, locate: { kind: "document", from, css } }
  }

  /** The content for the trigger with this `value`, or the only content */
  content(options: TriggerOptions = {}) {
    const name = options.value == null ? "content" : `content(${options.value})`
    return this.part("content", { name, value: options.value })
  }

  positioner() {
    return this.part("positioner", { name: "positioner" })
  }

  viewport() {
    return this.part("viewport", { name: "viewport" })
  }

  protected parts() {
    return { trigger: this.trigger() }
  }

  // Actions

  /** Moves the pointer onto the trigger. Opening waits for the open delay */
  hoverTrigger(options: TriggerOptions = {}) {
    return this.act({
      name: "hoverTrigger",
      args: valueArgs(options),
      run: async () => {
        await this.waitFor(this.trigger(options))
        await this.driver.hover(this.trigger(options))
      },
    })
  }

  /** Moves the pointer off the trigger, which closes it after its close delay */
  unhoverTrigger(options: TriggerOptions = {}) {
    return this.act({
      name: "unhoverTrigger",
      args: valueArgs(options),
      run: async () => {
        await this.waitFor(this.trigger(options))
        await this.driver.unhover(this.trigger(options))
      },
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

  blurTrigger(options: TriggerOptions = {}) {
    return this.act({
      name: "blurTrigger",
      args: valueArgs(options),
      run: async () => {
        await this.waitFor(this.trigger(options))
        await this.driver.blur(this.trigger(options))
      },
    })
  }

  clickTrigger(options: ClickOptions & TriggerOptions = {}) {
    return this.act({
      name: "clickTrigger",
      args: valueArgs(options),
      options,
      run: (interactionType) =>
        this.press({ target: this.trigger(options), interactionType, delay: options.delay, force: options.force }),
    })
  }

  // Grabbers

  async grabIsOpen(options: TriggerOptions = {}) {
    return !!(await this.first(await this.content(options)))?.visible
  }

  // Assertions

  seeContent(options: TriggerOptions = {}) {
    return this.see({
      name: "seeContent",
      args: valueArgs(options),
      check: async () => {
        const el = await this.first(await this.content(options))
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

  /** The trigger's `aria-describedby` is the content's id */
  seeTriggerIsDescribed(options: TriggerOptions = {}) {
    return this.see({
      name: "seeTriggerIsDescribed",
      args: valueArgs(options),
      check: async () => {
        const target = await this.content(options)
        const [el, content] = await Promise.all([this.first(this.trigger(options)), this.first(target)])
        const describedBy = el?.attrs["aria-describedby"]
        return {
          pass: !!content?.attrs.id && describedBy === content.attrs.id,
          actual: `aria-describedby=${describedBy}`,
        }
      },
    })
  }

  dontSeeTriggerIsDescribed(options: TriggerOptions = {}) {
    return this.see({
      name: "dontSeeTriggerIsDescribed",
      args: valueArgs(options),
      check: async () => {
        const describedBy = (await this.first(this.trigger(options)))?.attrs["aria-describedby"]
        return { pass: describedBy == null, actual: `aria-describedby=${describedBy}` }
      },
    })
  }

  /** The positioner is moving between triggers */
  seePositionerIsTransitioning() {
    return this.see({
      name: "seePositionerIsTransitioning",
      check: async () => {
        const el = await this.first(await this.positioner())
        return { pass: el?.attrs["data-transitioning"] != null, actual: "positioner is not transitioning" }
      },
    })
  }

  dontSeePositionerIsTransitioning() {
    return this.see({
      name: "dontSeePositionerIsTransitioning",
      check: async () => {
        const el = await this.first(await this.positioner())
        return { pass: el?.attrs["data-transitioning"] == null, actual: "positioner is transitioning" }
      },
    })
  }

  /** Where the current trigger sits relative to the previous one, from the viewport: `left`, `right`, `up` or `down` */
  seeActivationDirection(direction: string) {
    return this.see({
      name: "seeActivationDirection",
      args: [direction],
      check: async () => {
        const actual = (await this.first(await this.viewport()))?.attrs["data-activation-direction"]
        return { pass: actual === direction, actual: `data-activation-direction=${actual}` }
      },
    })
  }

  dontSeeActivationDirection() {
    return this.see({
      name: "dontSeeActivationDirection",
      check: async () => {
        const actual = (await this.first(await this.viewport()))?.attrs["data-activation-direction"]
        return { pass: actual == null, actual: `data-activation-direction=${actual}` }
      },
    })
  }
}
