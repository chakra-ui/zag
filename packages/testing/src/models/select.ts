import { Model, partSelector } from "../model"
import { formatTextMatch } from "../text"
import type { Box, CallOptions, ClickOptions, InteractionType, Target, TextMatch, TextMatchOptions } from "../types"

const root = partSelector("select", "root")
const trigger = partSelector("select", "trigger")
const content = partSelector("select", "content")
const item = partSelector("select", "item")

const isInside = (inner: Box | null, outer: Box | null) =>
  !!inner &&
  !!outer &&
  inner.y >= outer.y - 1 &&
  inner.y + inner.height <= outer.y + outer.height + 1 &&
  inner.x >= outer.x - 1 &&
  inner.x + inner.width <= outer.x + outer.width + 1

export interface ClickItemOptions extends TextMatchOptions {
  interactionType?: "mouse" | "touch" | undefined
  /** Click even when the item is disabled, to check that nothing happens */
  force?: boolean | undefined
}

/** Drives a select. The root is the select's root part, or an element containing it */
export class SelectModel extends Model {
  static readonly anchor = root
  readonly component = "Select"

  get rootPart() {
    return this.find({ from: this.root(), name: "root", css: root, self: true })
  }

  get trigger() {
    return this.find({ from: this.rootPart, name: "trigger", css: trigger })
  }

  get content() {
    return this.controlled({ from: this.trigger, name: "content", css: content })
  }

  get list() {
    return this.controlled({ from: this.trigger, name: "list", css: partSelector("select", "list") })
  }

  get label() {
    return this.find({ from: this.rootPart, name: "label", css: partSelector("select", "label") })
  }

  get clearTrigger() {
    return this.find({ from: this.rootPart, name: "clearTrigger", css: partSelector("select", "clear-trigger") })
  }

  get valueText() {
    return this.find({ from: this.rootPart, name: "valueText", css: partSelector("select", "value-text") })
  }

  get hiddenSelect() {
    return this.find({ from: this.rootPart, name: "hiddenSelect", css: "select" })
  }

  /** An item by its text: see `TextMatch` */
  item(label: TextMatch, options: TextMatchOptions = {}) {
    return this.find({
      from: this.content,
      name: `item(${formatTextMatch(label)})`,
      css: item,
      text: label,
      ...options,
    })
  }

  get items() {
    return this.find({ from: this.content, name: "items", css: item })
  }

  protected parts() {
    return { trigger: this.trigger, content: this.content, valueText: this.valueText }
  }

  // Actions

  /** Opens or closes: a pointer on the trigger, or Enter on the focused trigger */
  clickTrigger(options: ClickOptions = {}) {
    return this.act({
      name: "clickTrigger",
      options,
      run: (interactionType) =>
        this.press({ target: this.trigger, interactionType, delay: options.delay, force: options.force }),
    })
  }

  /** Clicks an item with a pointer, opening the select first when closed */
  clickItem(label: TextMatch, options: ClickItemOptions = {}) {
    return this.act({
      name: "clickItem",
      args: [label],
      options,
      run: (interactionType) => this.clickItemWith(this.item(label, options), interactionType, options.force),
    })
  }

  /**
   * Picks an item the way the interaction type would: a pointer clicks it; the keyboard opens from the trigger, moves
   * the highlight with ArrowDown and presses Enter
   */
  selectOption(label: TextMatch, options: CallOptions & TextMatchOptions = {}) {
    return this.act({
      name: "selectOption",
      args: [label],
      options,
      run: async (interactionType) => {
        const target = this.item(label, options)
        if (interactionType === "keyboard") await this.selectWithKeyboard(target)
        else await this.clickItemWith(target, interactionType)
      },
    })
  }

  clickClearTrigger(options: ClickOptions = {}) {
    return this.act({
      name: "clickClearTrigger",
      options,
      run: (interactionType) =>
        this.press({ target: this.clearTrigger, interactionType, delay: options.delay, force: options.force }),
    })
  }

  clickLabel() {
    return this.act({
      name: "clickLabel",
      run: async () => {
        await this.waitFor(this.label)
        await this.driver.click(this.label, { interactionType: "mouse" })
      },
    })
  }

  /** Presses the trigger, drags onto an item and releases there: opens and selects in one gesture */
  dragToItem(label: TextMatch, options: TextMatchOptions = {}) {
    return this.act({
      name: "dragToItem",
      args: [label],
      run: async () => {
        await this.waitFor(this.trigger)
        await this.driver.dragOnto(this.trigger, this.item(label, options), { steps: 8 })
      },
    })
  }

  hoverItem(label: TextMatch, options: TextMatchOptions = {}) {
    return this.act({
      name: "hoverItem",
      args: [label],
      run: async () => {
        await this.waitFor(this.item(label, options))
        await this.driver.hover(this.item(label, options))
      },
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

  private async clickItemWith(target: Target, interactionType: InteractionType, force?: boolean) {
    const pointer = interactionType === "touch" ? "touch" : "mouse"
    if (!(await this.grabIsOpen())) {
      await this.press({ target: this.trigger, interactionType: pointer })
      await this.driver.settle()
    }
    await this.waitFor(target)
    await this.driver.click(target, { interactionType: pointer, force })
  }

  private async selectWithKeyboard(target: Target) {
    if (!(await this.grabIsOpen())) {
      await this.press({ target: this.trigger, interactionType: "keyboard" })
      await this.driver.settle()
    }
    await this.waitFor(target)
    await this.highlightWithKeys(target, this.items)
    await this.driver.press("Enter")
  }

  // Grabbers

  async grabIsOpen() {
    return !!(await this.first(this.content))?.visible
  }

  /** Selected values, from the hidden select when it has options, else from the selected items */
  async grabValue(): Promise<string[]> {
    const select = await this.first(this.hiddenSelect)
    if (select?.selectedValues) return select.selectedValues.filter(Boolean)
    const items = await this.driver.snapshot(this.items)
    return items.filter((el) => el.attrs["aria-selected"] === "true").map((el) => el.attrs["data-value"])
  }

  async grabValueText(): Promise<string | null> {
    return (await this.first(this.valueText))?.text ?? null
  }

  /** Text of the highlighted item, or `null` */
  async grabHighlightedItem(): Promise<string | null> {
    const items = await this.driver.snapshot(this.items)
    return items.find((el) => el.attrs["data-highlighted"] != null)?.text ?? null
  }

  // Assertions

  seeContent() {
    return this.see({
      name: "seeContent",
      check: async () => ({ pass: await this.grabIsOpen(), actual: "content is not visible" }),
    })
  }

  dontSeeContent() {
    return this.see({
      name: "dontSeeContent",
      check: async () => ({ pass: !(await this.grabIsOpen()), actual: "content is visible" }),
    })
  }

  seeValue(values: string[]) {
    return this.see({
      name: "seeValue",
      args: [values],
      check: async () => {
        const actual = await this.grabValue()
        return { pass: JSON.stringify(actual) === JSON.stringify(values), actual: `value is ${JSON.stringify(actual)}` }
      },
    })
  }

  seeValueText(text: string) {
    return this.see({
      name: "seeValueText",
      args: [text],
      check: async () => {
        const actual = await this.grabValueText()
        return { pass: actual === text, actual: `value text is ${JSON.stringify(actual)}` }
      },
    })
  }

  seeItemIsHighlighted(label: TextMatch, options: TextMatchOptions = {}) {
    return this.see({
      name: "seeItemIsHighlighted",
      args: [label],
      check: async () => {
        const el = await this.first(this.item(label, options))
        const highlighted = await this.grabHighlightedItem()
        return {
          pass: el?.attrs["data-highlighted"] != null,
          actual: `highlighted item is ${JSON.stringify(highlighted)}`,
        }
      },
    })
  }

  dontSeeHighlightedItem() {
    return this.see({
      name: "dontSeeHighlightedItem",
      check: async () => {
        const highlighted = await this.grabHighlightedItem()
        return { pass: highlighted == null, actual: `highlighted item is ${JSON.stringify(highlighted)}` }
      },
    })
  }

  seeItemIsSelected(label: TextMatch, options: TextMatchOptions = {}) {
    return this.see({
      name: "seeItemIsSelected",
      args: [label],
      check: async () => {
        const el = await this.first(this.item(label, options))
        return {
          pass: el?.attrs["aria-selected"] === "true",
          actual: el ? "item is not selected" : "item is not rendered",
        }
      },
    })
  }

  dontSeeItemIsSelected(label: TextMatch, options: TextMatchOptions = {}) {
    return this.see({
      name: "dontSeeItemIsSelected",
      args: [label],
      check: async () => {
        const el = await this.first(this.item(label, options))
        return { pass: el?.attrs["aria-selected"] !== "true", actual: "item is selected" }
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

  seeListIsFocused() {
    return this.see({
      name: "seeListIsFocused",
      check: async () => ({ pass: !!(await this.first(this.list))?.focused, actual: "list is not focused" }),
    })
  }

  seeItemIsFocused(label: TextMatch, options: TextMatchOptions = {}) {
    return this.see({
      name: "seeItemIsFocused",
      args: [label],
      check: async () => {
        const el = await this.first(this.item(label, options))
        return { pass: !!el?.focused, actual: el ? "item is not focused" : "item not found" }
      },
    })
  }

  seeItemIsDisabled(label: TextMatch, options: TextMatchOptions = {}) {
    return this.see({
      name: "seeItemIsDisabled",
      args: [label],
      check: async () => {
        const el = await this.first(this.item(label, options))
        return { pass: el?.attrs["aria-disabled"] === "true", actual: el ? "item is enabled" : "item is not rendered" }
      },
    })
  }

  dontSeeItemIsDisabled(label: TextMatch, options: TextMatchOptions = {}) {
    return this.see({
      name: "dontSeeItemIsDisabled",
      args: [label],
      check: async () => {
        const el = await this.first(this.item(label, options))
        return {
          pass: !!el && el.attrs["aria-disabled"] !== "true",
          actual: el ? "item is disabled" : "item is not rendered",
        }
      },
    })
  }

  /** The item is scrolled into the list's visible area */
  seeItemIsInView(label: TextMatch, options: TextMatchOptions = {}) {
    return this.see({
      name: "seeItemIsInView",
      args: [label],
      check: async () => {
        const [box, itemBox] = await Promise.all([
          this.driver.box(this.list),
          this.driver.box(this.item(label, options)),
        ])
        return { pass: isInside(itemBox, box), actual: "item is out of view" }
      },
    })
  }
}
