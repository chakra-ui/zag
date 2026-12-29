import { Model, partSelector } from "../model"
import { formatTextMatch } from "../text"
import type { ClickOptions, TextMatch, TextMatchOptions } from "../types"

const root = partSelector("accordion", "root")
const itemTrigger = partSelector("accordion", "item-trigger")
const itemContent = partSelector("accordion", "item-content")

/** Drives an accordion. Items are found by their trigger's label: see `TextMatch` */
export class AccordionModel extends Model {
  static readonly anchor = root
  readonly component = "Accordion"

  get rootPart() {
    return this.find({ from: this.root(), name: "root", css: root, self: true })
  }

  get triggers() {
    return this.find({ from: this.rootPart, name: "triggers", css: itemTrigger })
  }

  trigger(label: TextMatch, options: TextMatchOptions = {}) {
    const name = `trigger(${formatTextMatch(label)})`
    return this.find({ from: this.rootPart, name, css: itemTrigger, text: label, ...options })
  }

  /** The content the trigger controls */
  content(label: TextMatch, options: TextMatchOptions = {}) {
    const name = `content(${formatTextMatch(label)})`
    return this.controlled({ from: this.trigger(label, options), name, css: itemContent })
  }

  protected parts() {
    return { root: this.rootPart, triggers: this.triggers }
  }

  // Actions

  /** Toggles an item: a pointer on its trigger, or Enter on the focused trigger */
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

  /**
   * Matches text inside items' closed content the way the browser's find-in-page does, which opens them. Several labels
   * match in the same task, like a search that hits more than one item
   */
  findInPage(...labels: TextMatch[]) {
    return this.act({
      name: "findInPage",
      args: labels,
      run: async () => {
        const contents = labels.map((label) => this.content(label))
        for (const content of contents) await this.waitFor(content)
        await this.driver.findInPage(contents)
      },
    })
  }

  // Grabbers

  async grabIsExpanded(label: TextMatch, options: TextMatchOptions = {}) {
    return (await this.first(this.trigger(label, options)))?.attrs["aria-expanded"] === "true"
  }

  /** Labels of the expanded items, in order */
  async grabExpandedItems() {
    const triggers = await this.driver.snapshot(this.triggers)
    return triggers.filter((el) => el.attrs["aria-expanded"] === "true").map((el) => el.name || el.text)
  }

  // Assertions

  /** The item's content is visible and its trigger expanded */
  seeContent(label: TextMatch, options: TextMatchOptions = {}) {
    return this.see({
      name: "seeContent",
      args: [label],
      check: async () => {
        const [trigger, content] = await Promise.all([
          this.first(this.trigger(label, options)),
          this.first(this.content(label, options)),
        ])
        if (!trigger) return { pass: false, actual: "trigger is not rendered" }
        return {
          pass: !!content?.visible && trigger.attrs["aria-expanded"] === "true",
          actual: content?.visible ? "trigger is not expanded" : "content is hidden",
        }
      },
    })
  }

  dontSeeContent(label: TextMatch, options: TextMatchOptions = {}) {
    return this.see({
      name: "dontSeeContent",
      args: [label],
      check: async () => {
        const [trigger, content] = await Promise.all([
          this.first(this.trigger(label, options)),
          this.first(this.content(label, options)),
        ])
        if (!trigger) return { pass: false, actual: "trigger is not rendered" }
        return {
          pass: !content?.visible && trigger.attrs["aria-expanded"] !== "true",
          actual: content?.visible ? "content is visible" : "trigger is expanded",
        }
      },
    })
  }

  seeAllItemsAreExpanded() {
    return this.see({
      name: "seeAllItemsAreExpanded",
      check: async () => {
        const triggers = await this.driver.snapshot(this.triggers)
        const collapsed = triggers.filter((el) => el.attrs["aria-expanded"] !== "true").map((el) => el.name || el.text)
        return {
          pass: triggers.length > 0 && collapsed.length === 0,
          actual: triggers.length ? `collapsed items are ${JSON.stringify(collapsed)}` : "no items are rendered",
        }
      },
    })
  }

  /** Every item is collapsed */
  dontSeeExpandedItem() {
    return this.see({
      name: "dontSeeExpandedItem",
      check: async () => {
        const triggers = await this.driver.snapshot(this.triggers)
        const expanded = triggers.filter((el) => el.attrs["aria-expanded"] === "true").map((el) => el.name || el.text)
        return {
          pass: triggers.length > 0 && expanded.length === 0,
          actual: triggers.length ? `expanded items are ${JSON.stringify(expanded)}` : "no items are rendered",
        }
      },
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

  seeTriggerIsDisabled(label: TextMatch, options: TextMatchOptions = {}) {
    return this.see({
      name: "seeTriggerIsDisabled",
      args: [label],
      check: async () => {
        const el = await this.first(this.trigger(label, options))
        return { pass: !!el?.disabled, actual: el ? "trigger is enabled" : "trigger is not rendered" }
      },
    })
  }

  /** Closed content stays in the page for find-in-page: `hidden="until-found"` */
  seeContentIsSearchable(label: TextMatch, options: TextMatchOptions = {}) {
    return this.see({
      name: "seeContentIsSearchable",
      args: [label],
      check: async () => {
        const el = await this.first(this.content(label, options))
        const hidden = el?.attrs["hidden"]
        return { pass: hidden === "until-found", actual: `hidden is ${JSON.stringify(hidden ?? null)}` }
      },
    })
  }
}
