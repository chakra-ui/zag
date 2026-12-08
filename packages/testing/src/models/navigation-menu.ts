import { Model, partSelector } from "../model"
import { formatTextMatch } from "../text"
import type { ClickOptions, TextMatch, TextMatchOptions } from "../types"

const root = partSelector("navigation-menu", "root")
const trigger = partSelector("navigation-menu", "trigger")
const content = partSelector("navigation-menu", "content")
const link = partSelector("navigation-menu", "link")

export type ActivationDirection = "left" | "right" | "up" | "down"

export interface InTriggerOptions extends TextMatchOptions {
  /** The label of the trigger whose content holds the link, or whose content to check */
  trigger?: TextMatch | undefined
}

/**
 * Drives a navigation menu. Items are found by their trigger's label: see `TextMatch`. Content is found through the
 * trigger's `aria-controls`, so a shared viewport doesn't matter.
 */
export class NavigationMenuModel extends Model {
  static readonly anchor = root
  readonly component = "NavigationMenu"

  get rootPart() {
    return this.find({ from: this.root(), name: "root", css: root, self: true })
  }

  get triggers() {
    return this.find({ from: this.rootPart, name: "triggers", css: trigger })
  }

  get viewport() {
    return this.find({ from: this.rootPart, name: "viewport", css: partSelector("navigation-menu", "viewport") })
  }

  trigger(label: TextMatch, options: TextMatchOptions = {}) {
    return this.find({
      from: this.rootPart,
      name: `trigger(${formatTextMatch(label)})`,
      css: trigger,
      text: label,
      ...options,
    })
  }

  /** The content the trigger controls */
  content(label: TextMatch, options: TextMatchOptions = {}) {
    const name = `content(${formatTextMatch(label)})`
    return this.controlled({ from: this.trigger(label, options), name, css: content })
  }

  /** A link in the list, or in a trigger's content when `trigger` is set */
  link(label: TextMatch, options: InTriggerOptions = {}) {
    const { trigger, exact } = options
    const from = trigger == null ? this.rootPart : this.content(trigger)
    return this.find({ from, name: `link(${formatTextMatch(label)})`, css: link, text: label, exact })
  }

  protected parts() {
    return { root: this.rootPart, triggers: this.triggers, viewport: this.viewport }
  }

  // Actions

  /** Toggles an item's content with a pointer, or Enter on the focused trigger */
  clickTrigger(label: TextMatch, options: ClickOptions & TextMatchOptions = {}) {
    return this.act({
      name: "clickTrigger",
      args: [label],
      options,
      run: (interactionType) =>
        this.press({
          target: this.trigger(label, options),
          interactionType,
          delay: options.delay,
          force: options.force,
        }),
    })
  }

  hoverTrigger(label: TextMatch, options: TextMatchOptions = {}) {
    return this.act({
      name: "hoverTrigger",
      args: [label],
      run: async () => {
        await this.waitFor(this.trigger(label, options))
        await this.driver.hover(this.trigger(label, options))
      },
    })
  }

  focusTrigger(label: TextMatch, options: TextMatchOptions = {}) {
    return this.act({
      name: "focusTrigger",
      args: [label],
      run: async () => {
        await this.waitFor(this.trigger(label, options))
        await this.driver.focus(this.trigger(label, options))
      },
    })
  }

  // Grabbers

  async grabIsOpen(label: TextMatch, options: TextMatchOptions = {}) {
    return !!(await this.first(this.content(label, options)))?.visible
  }

  // Assertions

  seeContent(label: TextMatch, options: TextMatchOptions = {}) {
    return this.see({
      name: "seeContent",
      args: [label],
      check: async () => {
        const el = await this.first(this.content(label, options))
        return { pass: !!el?.visible, actual: el ? "content is hidden" : "content is not rendered" }
      },
    })
  }

  dontSeeContent(label: TextMatch, options: TextMatchOptions = {}) {
    return this.see({
      name: "dontSeeContent",
      args: [label],
      check: async () => ({ pass: !(await this.grabIsOpen(label, options)), actual: "content is visible" }),
    })
  }

  seeTriggerIsFocused(label: TextMatch, options: TextMatchOptions = {}) {
    return this.see({
      name: "seeTriggerIsFocused",
      args: [label],
      check: async () => {
        const el = await this.first(this.trigger(label, options))
        return { pass: !!el?.focused, actual: el ? "trigger is not focused" : "trigger is not rendered" }
      },
    })
  }

  dontSeeTriggerIsFocused(label: TextMatch, options: TextMatchOptions = {}) {
    return this.see({
      name: "dontSeeTriggerIsFocused",
      args: [label],
      check: async () => ({
        pass: !(await this.first(this.trigger(label, options)))?.focused,
        actual: "trigger is focused",
      }),
    })
  }

  /** A link in the list, or in a trigger's content when `trigger` is set, has focus */
  seeLinkIsFocused(label: TextMatch, options: InTriggerOptions = {}) {
    return this.see({
      name: "seeLinkIsFocused",
      args: options.trigger != null ? [label, { trigger: options.trigger }] : [label],
      check: async () => {
        const el = await this.first(this.link(label, options))
        return { pass: !!el?.focused, actual: el ? "link is not focused" : "link is not rendered" }
      },
    })
  }

  dontSeeLinkIsFocused(label: TextMatch, options: InTriggerOptions = {}) {
    return this.see({
      name: "dontSeeLinkIsFocused",
      args: options.trigger != null ? [label, { trigger: options.trigger }] : [label],
      check: async () => ({ pass: !(await this.first(this.link(label, options)))?.focused, actual: "link is focused" }),
    })
  }

  /** No link in the content is taken out of the tab order */
  seeContentLinksAreTabbable(label: TextMatch, options: TextMatchOptions = {}) {
    return this.see({
      name: "seeContentLinksAreTabbable",
      args: [label],
      check: async () => {
        const untabbable = this.find({
          from: this.content(label, options),
          name: "untabbableLinks",
          css: `${link}[tabindex="-1"]`,
        })
        const count = (await this.driver.snapshot(untabbable)).length
        return { pass: count === 0, actual: `${count} links have tabindex="-1"` }
      },
    })
  }

  dontSeeContentLinksAreTabbable(label: TextMatch, options: TextMatchOptions = {}) {
    return this.see({
      name: "dontSeeContentLinksAreTabbable",
      args: [label],
      check: async () => {
        const untabbable = this.find({
          from: this.content(label, options),
          name: "untabbableLinks",
          css: `${link}[tabindex="-1"]`,
        })
        return { pass: (await this.driver.snapshot(untabbable)).length > 0, actual: "every link is tabbable" }
      },
    })
  }

  /** Where the active item sits relative to the previous one, on the viewport, or on a trigger's content */
  seeActivationDirection(direction: ActivationDirection, options: InTriggerOptions = {}) {
    return this.see({
      name: "seeActivationDirection",
      args: options.trigger != null ? [direction, { trigger: options.trigger }] : [direction],
      check: async () => {
        const target = options.trigger == null ? this.viewport : this.content(options.trigger, options)
        const actual = (await this.first(target))?.attrs["data-activation-direction"]
        return { pass: actual === direction, actual: `activation direction is ${actual ?? "unset"}` }
      },
    })
  }

  /** No activation direction, as when opening from closed */
  dontSeeActivationDirection(options: InTriggerOptions = {}) {
    return this.see({
      name: "dontSeeActivationDirection",
      args: options.trigger != null ? [{ trigger: options.trigger }] : [],
      check: async () => {
        const target = options.trigger == null ? this.viewport : this.content(options.trigger, options)
        const el = await this.first(target)
        const actual = el?.attrs["data-activation-direction"]
        return {
          pass: !!el && actual == null,
          actual: el ? `activation direction is ${actual}` : `${target.name} is not rendered`,
        }
      },
    })
  }
}
