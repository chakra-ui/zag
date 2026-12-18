import { Model, partSelector } from "../model"
import { formatTextMatch } from "../text"
import type { Box, ClickOptions, Target, TextMatch, TextMatchOptions } from "../types"

const root = partSelector("tabs", "root")
const trigger = partSelector("tabs", "trigger")
const content = partSelector("tabs", "content")

const quote = (value: string) => `"${value.replace(/["\\]/g, "\\$&")}"`

/** How far the indicator may be from the selected trigger, in px */
const INDICATOR_TOLERANCE = 2

/**
 * Drives tabs. Triggers are found by their text: see `TextMatch`. A panel is found through its `aria-labelledby`, since
 * only the selected trigger has `aria-controls`.
 */
export class TabsModel extends Model {
  static readonly anchor = root
  readonly component = "Tabs"

  get rootPart() {
    return this.find({ from: this.root(), name: "root", css: root, self: true })
  }

  get list() {
    return this.find({ from: this.rootPart, name: "list", css: partSelector("tabs", "list") })
  }

  get triggers() {
    return this.find({ from: this.rootPart, name: "triggers", css: trigger })
  }

  get selectedTrigger() {
    return this.find({ from: this.rootPart, name: "selectedTrigger", css: `${trigger}[aria-selected=true]` })
  }

  get indicator() {
    return this.find({ from: this.rootPart, name: "indicator", css: partSelector("tabs", "indicator") })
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

  /** The panel the trigger with this label names */
  async content(label: TextMatch, options: TextMatchOptions = {}): Promise<Target> {
    const name = `content(${formatTextMatch(label)})`
    const id = (await this.first(this.trigger(label, options)))?.attrs.id
    if (!id) return this.find({ from: this.rootPart, name, css: "zag-testing-no-match" })
    return this.find({ from: this.rootPart, name, css: `${content}[aria-labelledby=${quote(id)}]` })
  }

  protected parts() {
    return { root: this.rootPart, list: this.list, selectedTrigger: this.selectedTrigger, indicator: this.indicator }
  }

  // Actions

  /** Selects a tab with a pointer, or Enter on the focused trigger */
  /** A pointer on the trigger, with `modifiers` held, like `Shift` to open a link trigger elsewhere */
  clickTrigger(label: TextMatch, options: ClickOptions & TextMatchOptions = {}) {
    return this.act({
      name: "clickTrigger",
      args: options.modifiers ? [label, { modifiers: options.modifiers }] : [label],
      options,
      run: async (interactionType) => {
        const target = this.trigger(label, options)
        if (!options.modifiers) {
          await this.press({ target, interactionType, delay: options.delay, force: options.force })
          return
        }
        await this.waitFor(target)
        await this.driver.click(target, {
          interactionType,
          delay: options.delay,
          force: options.force,
          modifiers: options.modifiers,
        })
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

  /** Drags a trigger onto another, past its middle, to reorder sortable tabs */
  dragTriggerTo(label: TextMatch, target: TextMatch, options: TextMatchOptions = {}) {
    return this.act({
      name: "dragTriggerTo",
      args: [label, target],
      run: async () => {
        const source = this.trigger(label, options)
        await this.waitFor(source)
        const [from, to] = await Promise.all([this.driver.box(source), this.driver.box(this.trigger(target, options))])
        if (!from || !to) throw new Error("trigger has no box")
        const y = from.height / 2
        // Release near the target's far edge, so it drops past the target
        const x = to.x > from.x ? to.x + to.width - 4 : to.x + 4
        await this.driver.drag(source, { from: { x: from.width / 2, y }, to: { x: x - from.x, y }, steps: 10 })
      },
    })
  }

  // Grabbers

  /** The triggers' text, in order */
  async grabTriggers() {
    return (await this.driver.snapshot(this.triggers)).map((el) => el.text)
  }

  async grabSelectedTrigger(): Promise<string | null> {
    return (await this.first(this.selectedTrigger))?.text ?? null
  }

  /** How far the list is scrolled sideways, in px */
  async grabListScroll(): Promise<number | null> {
    return (await this.first(this.list))?.scroll.left ?? null
  }

  // Assertions

  seeTriggers(labels: string[]) {
    return this.see({
      name: "seeTriggers",
      args: [labels],
      check: async () => {
        const actual = await this.grabTriggers()
        return {
          pass: JSON.stringify(actual) === JSON.stringify(labels),
          actual: `triggers are ${JSON.stringify(actual)}`,
        }
      },
    })
  }

  seeTriggerIsSelected(label: TextMatch, options: TextMatchOptions = {}) {
    return this.see({
      name: "seeTriggerIsSelected",
      args: [label],
      check: async () => {
        const el = await this.first(this.trigger(label, options))
        return {
          pass: el?.attrs["aria-selected"] === "true",
          actual: `selected trigger is ${JSON.stringify(await this.grabSelectedTrigger())}`,
        }
      },
    })
  }

  dontSeeTriggerIsSelected(label: TextMatch, options: TextMatchOptions = {}) {
    return this.see({
      name: "dontSeeTriggerIsSelected",
      args: [label],
      check: async () => ({
        pass: (await this.first(this.trigger(label, options)))?.attrs["aria-selected"] !== "true",
        actual: "trigger is selected",
      }),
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

  /** The trigger is fully inside the list's visible area, give or take a rounded pixel */
  seeTriggerIsInView(label: TextMatch, options: TextMatchOptions = {}) {
    return this.see({
      name: "seeTriggerIsInView",
      args: [label],
      check: async () => {
        const [box, list] = await Promise.all([
          this.driver.box(this.trigger(label, options)),
          this.driver.box(this.list),
        ])
        const inside = !!box && !!list && box.x >= list.x - 1 && box.x + box.width <= list.x + list.width + 1
        return { pass: inside, actual: "trigger is outside the list's visible area" }
      },
    })
  }

  /** Focus is on one of the triggers */
  seeFocusInList() {
    return this.see({
      name: "seeFocusInList",
      check: async () => ({ pass: !!(await this.first(this.list))?.focusWithin, actual: "focus is outside the list" }),
    })
  }

  dontSeeFocusInList() {
    return this.see({
      name: "dontSeeFocusInList",
      check: async () => ({ pass: !(await this.first(this.list))?.focusWithin, actual: "focus is in the list" }),
    })
  }

  /** The trigger is the list's tab stop (`tabindex="0"`) */
  seeTriggerIsTabbable(label: TextMatch, options: TextMatchOptions = {}) {
    return this.see({
      name: "seeTriggerIsTabbable",
      args: [label],
      check: async () => {
        const el = await this.first(this.trigger(label, options))
        return { pass: el?.attrs.tabindex === "0", actual: `tabindex is ${el?.attrs.tabindex}` }
      },
    })
  }

  dontSeeTriggerIsTabbable(label: TextMatch, options: TextMatchOptions = {}) {
    return this.see({
      name: "dontSeeTriggerIsTabbable",
      args: [label],
      check: async () => {
        const el = await this.first(this.trigger(label, options))
        return { pass: Number(el?.attrs.tabindex) < 0, actual: `tabindex is ${el?.attrs.tabindex}` }
      },
    })
  }

  /** The trigger's panel is visible */
  seeContent(label: TextMatch, options: TextMatchOptions = {}) {
    return this.see({
      name: "seeContent",
      args: [label],
      check: async () => {
        const el = await this.first(await this.content(label, options))
        return { pass: !!el?.visible, actual: el ? "content is hidden" : "content is not rendered" }
      },
    })
  }

  dontSeeContent(label: TextMatch, options: TextMatchOptions = {}) {
    return this.see({
      name: "dontSeeContent",
      args: [label],
      check: async () => ({
        pass: !(await this.first(await this.content(label, options)))?.visible,
        actual: "content is visible",
      }),
    })
  }

  /** Where the selection last moved, from the root's `data-activation-direction`: `left`, `right`, `up`, `down` or `none` */
  seeActivationDirection(direction: string) {
    return this.see({
      name: "seeActivationDirection",
      args: [direction],
      check: async () => {
        const actual = (await this.first(this.rootPart))?.attrs["data-activation-direction"]
        return { pass: actual === direction, actual: `data-activation-direction=${actual}` }
      },
    })
  }

  /** The indicator isn't measured, like in a hidden tab list, so the selected trigger paints its own pill */
  seeIndicatorIsPending() {
    return this.see({
      name: "seeIndicatorIsPending",
      check: async () => {
        const el = await this.first(this.selectedTrigger)
        return { pass: el?.attrs["data-indicator-pending"] != null, actual: "indicator is measured" }
      },
    })
  }

  /** The indicator starts where the selected trigger starts, along the list's orientation */
  seeIndicatorOnSelectedTrigger() {
    return this.see({
      name: "seeIndicatorOnSelectedTrigger",
      check: async () => {
        const [rootEl, indicator, selected] = await Promise.all([
          this.first(this.rootPart),
          this.driver.box(this.indicator),
          this.driver.box(this.selectedTrigger),
        ])
        if (!indicator || !selected) return { pass: false, actual: "indicator or selected trigger is not rendered" }
        const axis: keyof Box = rootEl?.attrs["data-orientation"] === "vertical" ? "y" : "x"
        const distance = Math.abs(indicator[axis] - selected[axis])
        return { pass: distance < INDICATOR_TOLERANCE, actual: `indicator is ${distance}px off along ${axis}` }
      },
    })
  }
}
