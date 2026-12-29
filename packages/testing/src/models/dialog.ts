import { Model, partSelector } from "../model"
import type { ClickOptions } from "../types"

const trigger = partSelector("dialog", "trigger")
const content = partSelector("dialog", "content")
const closeTrigger = partSelector("dialog", "close-trigger")

/**
 * Drives a dialog through its trigger. The root is the trigger, or an element containing it; the content is found
 * through the trigger's `aria-controls`, so portals don't matter.
 */
export class DialogModel extends Model {
  static readonly anchor = trigger
  readonly component = "Dialog"

  get trigger() {
    return this.find({ from: this.root(), name: "trigger", css: trigger, self: true })
  }

  get content() {
    return this.controlled({ from: this.trigger, name: "content", css: content })
  }

  get closeTrigger() {
    // Skip close triggers of dialogs nested inside this one
    return this.find({ from: this.content, name: "closeTrigger", css: `${closeTrigger}:not(:scope ${content} *)` })
  }

  protected parts() {
    return { trigger: this.trigger, content: this.content, closeTrigger: this.closeTrigger }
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

  focusTrigger() {
    return this.act({
      name: "focusTrigger",
      run: async () => {
        await this.waitFor(this.trigger)
        await this.driver.focus(this.trigger)
      },
    })
  }

  // Grabbers

  async grabIsOpen() {
    return !!(await this.first(this.content))?.visible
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
      check: async () => {
        const el = await this.first(this.content)
        return { pass: !el?.visible, actual: "content is visible" }
      },
    })
  }

  seeTriggerIsFocused() {
    return this.see({
      name: "seeTriggerIsFocused",
      check: async () => {
        const el = await this.first(this.trigger)
        return { pass: !!el?.focused, actual: "trigger is not focused" }
      },
    })
  }

  dontSeeTriggerIsFocused() {
    return this.see({
      name: "dontSeeTriggerIsFocused",
      check: async () => {
        const el = await this.first(this.trigger)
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

  /** Focus is on the content or an element inside it */
  seeFocusInside() {
    return this.see({
      name: "seeFocusInside",
      check: async () => {
        const el = await this.first(this.content)
        return { pass: !!el?.focusWithin, actual: "focus is outside the content" }
      },
    })
  }

  dontSeeFocusInside() {
    return this.see({
      name: "dontSeeFocusInside",
      check: async () => {
        const el = await this.first(this.content)
        return { pass: !el?.focusWithin, actual: "focus is inside the content" }
      },
    })
  }
}
