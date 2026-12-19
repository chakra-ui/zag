import { Model, partSelector } from "../model"
import { formatTextMatch } from "../text"
import type { ClickOptions, InteractionType, Target, TextMatch, TextMatchOptions } from "../types"

const root = partSelector("cascade-select", "root")
const trigger = partSelector("cascade-select", "trigger")
const content = partSelector("cascade-select", "content")
const list = partSelector("cascade-select", "list")
const item = partSelector("cascade-select", "item")
const itemText = partSelector("cascade-select", "item-text")

export interface ClickItemOptions extends TextMatchOptions {
  interactionType?: "mouse" | "touch" | undefined
  /** Click even when the item is disabled, to check that nothing happens */
  force?: boolean | undefined
}

/** Drives a cascade select. Items are found by their text: see `TextMatch` */
export class CascadeSelectModel extends Model {
  static readonly anchor = root
  readonly component = "CascadeSelect"

  get rootPart() {
    return this.find({ from: this.root(), name: "root", css: root, self: true })
  }

  get label() {
    return this.find({ from: this.rootPart, name: "label", css: partSelector("cascade-select", "label") })
  }

  get trigger() {
    return this.find({ from: this.rootPart, name: "trigger", css: trigger })
  }

  get clearTrigger() {
    return this.find({
      from: this.rootPart,
      name: "clearTrigger",
      css: partSelector("cascade-select", "clear-trigger"),
    })
  }

  get valueText() {
    return this.find({ from: this.rootPart, name: "valueText", css: partSelector("cascade-select", "value-text") })
  }

  get content() {
    return this.controlled({ from: this.trigger, name: "content", css: content })
  }

  /** The list at a depth: 0 for the top level, 1 for the children of the highlighted item, and so on */
  list(depth: number) {
    return this.find({ from: this.content, name: `list(${depth})`, css: `${list}[data-depth="${depth}"]` })
  }

  item(label: TextMatch, options: TextMatchOptions = {}) {
    return this.find({
      from: this.content,
      name: `item(${formatTextMatch(label)})`,
      css: item,
      text: label,
      ...options,
    })
  }

  itemIndicator(label: TextMatch, options: TextMatchOptions = {}) {
    const name = `itemIndicator(${formatTextMatch(label)})`
    return this.find({ from: this.item(label, options), name, css: partSelector("cascade-select", "item-indicator") })
  }

  get items() {
    return this.find({ from: this.content, name: "items", css: item })
  }

  protected parts() {
    return { trigger: this.trigger, content: this.content, valueText: this.valueText, items: this.items }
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

  /** Clicks an item with a pointer, opening the cascade select first when closed */
  clickItem(label: TextMatch, options: ClickItemOptions = {}) {
    return this.act({
      name: "clickItem",
      args: [label],
      options,
      run: (interactionType) => this.clickItemWith(this.item(label, options), interactionType, options.force),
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

  // Grabbers

  async grabIsOpen() {
    return !!(await this.first(this.content))?.visible
  }

  async grabValueText(): Promise<string | null> {
    return (await this.first(this.valueText))?.text ?? null
  }

  /** Text of the highlighted items, the highlighted path from the top level down */
  async grabHighlightedItems(): Promise<string[]> {
    const texts = await this.driver.snapshot(
      this.find({ from: this.content, name: "highlightedItems", css: `${itemText}[data-highlighted]` }),
    )
    return texts.map((el) => el.text)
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

  seeContentIsFocused() {
    return this.see({
      name: "seeContentIsFocused",
      check: async () => ({ pass: !!(await this.first(this.content))?.focused, actual: "content is not focused" }),
    })
  }

  seeTriggerIsFocused() {
    return this.see({
      name: "seeTriggerIsFocused",
      check: async () => ({ pass: !!(await this.first(this.trigger))?.focused, actual: "trigger is not focused" }),
    })
  }

  seeTriggerFocusRing() {
    return this.see({
      name: "seeTriggerFocusRing",
      check: async () => {
        const el = await this.first(this.trigger)
        return {
          pass: !!el?.focusVisible,
          actual: el?.focused ? "trigger has no focus ring" : "trigger is not focused",
        }
      },
    })
  }

  dontSeeTriggerFocusRing() {
    return this.see({
      name: "dontSeeTriggerFocusRing",
      check: async () => {
        const el = await this.first(this.trigger)
        return {
          pass: !!el?.focused && !el.focusVisible,
          actual: el?.focused ? "trigger has a focus ring" : "trigger is not focused",
        }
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

  seeClearTrigger() {
    return this.see({
      name: "seeClearTrigger",
      check: async () => ({
        pass: !!(await this.first(this.clearTrigger))?.visible,
        actual: "clear trigger is not visible",
      }),
    })
  }

  dontSeeClearTrigger() {
    return this.see({
      name: "dontSeeClearTrigger",
      check: async () => ({
        pass: !(await this.first(this.clearTrigger))?.visible,
        actual: "clear trigger is visible",
      }),
    })
  }

  seeList(depth: number) {
    return this.see({
      name: "seeList",
      args: [depth],
      check: async () => ({ pass: !!(await this.first(this.list(depth)))?.visible, actual: "list is not visible" }),
    })
  }

  dontSeeList(depth: number) {
    return this.see({
      name: "dontSeeList",
      args: [depth],
      check: async () => ({ pass: !(await this.first(this.list(depth)))?.visible, actual: "list is visible" }),
    })
  }

  seeItemIsHighlighted(label: TextMatch, options: TextMatchOptions = {}) {
    return this.see({
      name: "seeItemIsHighlighted",
      args: [label],
      check: async () => {
        const el = await this.first(this.item(label, options))
        const highlighted = await this.grabHighlightedItems()
        return {
          pass: el?.attrs["data-highlighted"] != null,
          actual: `highlighted items are ${JSON.stringify(highlighted)}`,
        }
      },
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

  dontSeeItemIsHighlighted(label: TextMatch, options: TextMatchOptions = {}) {
    return this.see({
      name: "dontSeeItemIsHighlighted",
      args: [label],
      check: async () => {
        const el = await this.first(this.item(label, options))
        return { pass: !!el && el.attrs["data-highlighted"] == null, actual: el ? "item is highlighted" : "no item" }
      },
    })
  }

  dontSeeHighlightedItem() {
    return this.see({
      name: "dontSeeHighlightedItem",
      check: async () => {
        const highlighted = await this.grabHighlightedItems()
        return { pass: highlighted.length === 0, actual: `highlighted items are ${JSON.stringify(highlighted)}` }
      },
    })
  }

  /** How many items are highlighted: one per level of the highlighted path */
  seeNumberOfHighlightedItems(count: number) {
    return this.see({
      name: "seeNumberOfHighlightedItems",
      args: [count],
      check: async () => {
        const highlighted = await this.grabHighlightedItems()
        return { pass: highlighted.length === count, actual: `highlighted items are ${JSON.stringify(highlighted)}` }
      },
    })
  }

  /** The item is fully inside the content's visible area */
  seeItemIsInViewport(label: TextMatch, options: TextMatchOptions = {}) {
    return this.see({
      name: "seeItemIsInViewport",
      args: [label],
      check: async () => {
        const [box, viewport] = await Promise.all([
          this.driver.box(this.item(label, options)),
          this.driver.box(this.content),
        ])
        const inside =
          !!box &&
          !!viewport &&
          box.x >= viewport.x &&
          box.y >= viewport.y &&
          box.x + box.width <= viewport.x + viewport.width &&
          box.y + box.height <= viewport.y + viewport.height
        return { pass: inside, actual: "item is outside the content's visible area" }
      },
    })
  }

  seeItemIndicator(label: TextMatch, options: TextMatchOptions = {}) {
    return this.see({
      name: "seeItemIndicator",
      args: [label],
      check: async () => ({
        pass: !!(await this.first(this.itemIndicator(label, options)))?.visible,
        actual: "item indicator is not visible",
      }),
    })
  }

  dontSeeItemIndicator(label: TextMatch, options: TextMatchOptions = {}) {
    return this.see({
      name: "dontSeeItemIndicator",
      args: [label],
      check: async () => ({
        pass: !(await this.first(this.itemIndicator(label, options)))?.visible,
        actual: "item indicator is visible",
      }),
    })
  }

  seeItemIsDisabled(label: TextMatch, options: TextMatchOptions = {}) {
    return this.see({
      name: "seeItemIsDisabled",
      args: [label],
      check: async () => {
        const el = await this.first(this.item(label, options))
        return {
          pass: el?.attrs["data-disabled"] != null && el.attrs["aria-disabled"] === "true",
          actual: el ? "item is enabled" : "item is not rendered",
        }
      },
    })
  }

  dontSeeItemIsDisabled(label: TextMatch, options: TextMatchOptions = {}) {
    return this.see({
      name: "dontSeeItemIsDisabled",
      args: [label],
      check: async () => {
        const el = await this.first(this.item(label, options))
        return { pass: !!el && el.attrs["data-disabled"] == null, actual: el ? "item is disabled" : "no item" }
      },
    })
  }
}
