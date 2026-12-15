import { Model, partSelector } from "../model"
import type { Box, Target } from "../types"

const trigger = partSelector("hover-card", "trigger")
const content = partSelector("hover-card", "content")

export interface TriggerOptions {
  /** The trigger's `value`, when several triggers share one hover card */
  value?: string | undefined
}

export type InstantReason = "focus" | "dismiss"

const byValue = (css: string, value: string | undefined) =>
  value == null ? css : `${css}[data-value="${value.replace(/"/g, '\\"')}"]`

/**
 * Drives a hover card through its trigger. The root is a trigger, or an element containing the triggers. Nothing links
 * a trigger to its content, so the content is found anywhere in the trigger's document; open and close delays are
 * the caller's to wait out
 */
export class HoverCardModel extends Model {
  static readonly anchor = trigger
  readonly component = "HoverCard"

  /** The trigger with this `value`, or the only trigger */
  trigger({ value }: TriggerOptions = {}) {
    const name = value == null ? "trigger" : `trigger(${value})`
    return this.find({ from: this.root(), name, css: byValue(trigger, value), self: true })
  }

  /** The content for this trigger `value`, or the only content */
  content({ value }: TriggerOptions = {}): Target {
    const name = value == null ? "content" : `content(${value})`
    return { name, locate: { kind: "document", from: this.root(), css: byValue(content, value) } }
  }

  get positioner() {
    return this.closest({ from: this.content(), name: "positioner", css: partSelector("hover-card", "positioner") })
  }

  protected parts() {
    return { trigger: this.trigger(), content: this.content(), positioner: this.positioner }
  }

  private valueArgs(options: TriggerOptions) {
    return options.value != null ? [{ value: options.value }] : []
  }

  // Actions

  /** Moves the pointer onto the trigger, which opens the card after its open delay */
  hoverTrigger(options: TriggerOptions = {}) {
    return this.act({
      name: "hoverTrigger",
      args: this.valueArgs(options),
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
      args: this.valueArgs(options),
      run: async () => {
        await this.waitFor(this.trigger(options))
        await this.driver.unhover(this.trigger(options))
      },
    })
  }

  /** Focuses the trigger, which opens the card after its open delay when focus is visible */
  focusTrigger(options: TriggerOptions = {}) {
    return this.act({
      name: "focusTrigger",
      args: this.valueArgs(options),
      run: async () => {
        await this.waitFor(this.trigger(options))
        await this.driver.focus(this.trigger(options))
      },
    })
  }

  hoverContent(options: TriggerOptions = {}) {
    return this.act({
      name: "hoverContent",
      args: this.valueArgs(options),
      run: async () => {
        await this.waitFor(this.content(options))
        await this.driver.hover(this.content(options))
      },
    })
  }

  // Grabbers

  async grabIsOpen(options: TriggerOptions = {}) {
    return !!(await this.first(this.content(options)))?.visible
  }

  async grabTriggerBox(options: TriggerOptions = {}): Promise<Box | null> {
    return this.driver.box(this.trigger(options))
  }

  async grabContentBox(options: TriggerOptions = {}): Promise<Box | null> {
    return this.driver.box(this.content(options))
  }

  async grabPositionerBox(): Promise<Box | null> {
    return this.driver.box(this.positioner)
  }

  // Assertions

  seeContent(options: TriggerOptions = {}) {
    return this.see({
      name: "seeContent",
      args: this.valueArgs(options),
      check: async () => {
        const el = await this.first(this.content(options))
        return { pass: !!el?.visible, actual: el ? "content is hidden" : "content is not rendered" }
      },
    })
  }

  dontSeeContent(options: TriggerOptions = {}) {
    return this.see({
      name: "dontSeeContent",
      args: this.valueArgs(options),
      check: async () => ({ pass: !(await this.grabIsOpen(options)), actual: "content is visible" }),
    })
  }

  /** The content is marked open. Content that is closing stays visible until its exit animation ends */
  seeContentIsOpen(options: TriggerOptions = {}) {
    return this.see({
      name: "seeContentIsOpen",
      args: this.valueArgs(options),
      check: async () => {
        const state = (await this.first(this.content(options)))?.attrs["data-state"]
        return { pass: state === "open", actual: `data-state is ${state}` }
      },
    })
  }

  dontSeeContentIsOpen(options: TriggerOptions = {}) {
    return this.see({
      name: "dontSeeContentIsOpen",
      args: this.valueArgs(options),
      check: async () => {
        const state = (await this.first(this.content(options)))?.attrs["data-state"]
        return { pass: state === "closed", actual: `data-state is ${state}` }
      },
    })
  }

  /** The content skips its animation because focus opened it or a dismissal closed it */
  seeContentIsInstant(reason: InstantReason) {
    return this.see({
      name: "seeContentIsInstant",
      args: [reason],
      check: async () => {
        const actual = (await this.first(this.content()))?.attrs["data-instant"]
        return { pass: actual === reason, actual: `data-instant is ${actual}` }
      },
    })
  }

  dontSeeContentIsInstant() {
    return this.see({
      name: "dontSeeContentIsInstant",
      check: async () => {
        const el = await this.first(this.content())
        return {
          pass: !!el && el.attrs["data-instant"] == null,
          actual: `data-instant is ${el?.attrs["data-instant"]}`,
        }
      },
    })
  }

  seeTriggerIsFocused(options: TriggerOptions = {}) {
    return this.see({
      name: "seeTriggerIsFocused",
      args: this.valueArgs(options),
      check: async () => ({
        pass: !!(await this.first(this.trigger(options)))?.focused,
        actual: "trigger is not focused",
      }),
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
