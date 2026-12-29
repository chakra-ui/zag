import { Model, partSelector } from "../model"
import type { ClickOptions } from "../types"

const root = partSelector("collapsible", "root")

/** Drives a collapsible through its trigger. With nested ones, it finds the outer one's parts */
export class CollapsibleModel extends Model {
  static readonly anchor = root
  readonly component = "Collapsible"

  get rootPart() {
    return this.find({ from: this.root(), name: "root", css: root, self: true })
  }

  get trigger() {
    return this.find({ from: this.rootPart, name: "trigger", css: partSelector("collapsible", "trigger") })
  }

  get content() {
    return this.find({ from: this.rootPart, name: "content", css: partSelector("collapsible", "content") })
  }

  protected parts() {
    return { root: this.rootPart, trigger: this.trigger, content: this.content }
  }

  // Actions

  /** Toggles: a pointer on the trigger, or Enter on the focused trigger */
  clickTrigger(options: ClickOptions = {}) {
    return this.act({
      name: "clickTrigger",
      options,
      run: (interactionType) =>
        this.press({ target: this.trigger, interactionType, delay: options.delay, force: options.force }),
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

  /** Matches text inside the closed content the way the browser's find-in-page does, which opens it */
  findInPage() {
    return this.act({
      name: "findInPage",
      run: async () => {
        await this.waitFor(this.content)
        await this.driver.findInPage([this.content])
      },
    })
  }

  // Grabbers

  async grabIsOpen() {
    return (await this.first(this.rootPart))?.attrs["data-state"] === "open"
  }

  // Assertions

  /** Open, with the content visible */
  seeContent() {
    return this.see({
      name: "seeContent",
      check: async () => {
        const [root, content] = await Promise.all([this.first(this.rootPart), this.first(this.content)])
        return {
          pass: !!content?.visible && root?.attrs["data-state"] === "open",
          actual: content?.visible ? "collapsible is closed" : "content is hidden",
        }
      },
    })
  }

  /** The content is hidden. One with a collapsed size stays visible: see `dontSeeTriggerIsExpanded` */
  dontSeeContent() {
    return this.see({
      name: "dontSeeContent",
      check: async () => {
        const [root, content] = await Promise.all([this.first(this.rootPart), this.first(this.content)])
        if (!root) return { pass: false, actual: "collapsible is not rendered" }
        return {
          pass: !content?.visible && root.attrs["data-state"] === "closed",
          actual: content?.visible ? "content is visible" : "collapsible is open",
        }
      },
    })
  }

  /** The closed content is hidden, but find-in-page can still match it */
  seeContentIsSearchable() {
    return this.see({
      name: "seeContentIsSearchable",
      check: async () => {
        const hidden = (await this.first(this.content))?.attrs["hidden"]
        return { pass: hidden === "until-found", actual: `hidden is ${JSON.stringify(hidden ?? null)}` }
      },
    })
  }

  seeTriggerIsExpanded() {
    return this.see({
      name: "seeTriggerIsExpanded",
      check: async () => ({
        pass: (await this.first(this.trigger))?.attrs["aria-expanded"] === "true",
        actual: "trigger is not expanded",
      }),
    })
  }

  dontSeeTriggerIsExpanded() {
    return this.see({
      name: "dontSeeTriggerIsExpanded",
      check: async () => ({
        pass: (await this.first(this.trigger))?.attrs["aria-expanded"] === "false",
        actual: "trigger is expanded",
      }),
    })
  }

  seeTriggerIsFocused() {
    return this.see({
      name: "seeTriggerIsFocused",
      check: async () => ({ pass: !!(await this.first(this.trigger))?.focused, actual: "trigger is not focused" }),
    })
  }

  dontSeeTriggerIsFocused() {
    return this.see({
      name: "dontSeeTriggerIsFocused",
      check: async () => ({ pass: !(await this.first(this.trigger))?.focused, actual: "trigger is focused" }),
    })
  }

  seeTriggerIsDisabled() {
    return this.see({
      name: "seeTriggerIsDisabled",
      check: async () => ({ pass: !!(await this.first(this.trigger))?.disabled, actual: "trigger is enabled" }),
    })
  }

  dontSeeTriggerIsDisabled() {
    return this.see({
      name: "dontSeeTriggerIsDisabled",
      check: async () => ({ pass: !(await this.first(this.trigger))?.disabled, actual: "trigger is disabled" }),
    })
  }
}
