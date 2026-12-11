import { Model, partSelector } from "../model"
import { formatTextMatch } from "../text"
import type { ClickOptions, TextMatch, TextMatchOptions } from "../types"

const root = partSelector("gridlist", "root")
const item = partSelector("gridlist", "item")

/** Drives a grid list. Items are found by their text: see `TextMatch` */
export class GridListModel extends Model {
  static readonly anchor = root
  readonly component = "GridList"

  get rootPart() {
    return this.find({ from: this.root(), name: "root", css: root, self: true })
  }

  get label() {
    return this.find({ from: this.rootPart, name: "label", css: partSelector("gridlist", "label") })
  }

  get content() {
    return this.find({ from: this.rootPart, name: "content", css: partSelector("gridlist", "content") })
  }

  get items() {
    return this.find({ from: this.content, name: "items", css: item })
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

  /** A button inside an item, other than its selection checkbox */
  itemButton(label: TextMatch, name: TextMatch) {
    return this.find({
      from: this.item(label),
      name: `itemButton(${formatTextMatch(label)}, ${formatTextMatch(name)})`,
      css: 'button:not([role="checkbox"])',
      text: name,
    })
  }

  protected parts() {
    return { root: this.rootPart, label: this.label, content: this.content, items: this.items }
  }

  // Actions

  /** A pointer on the item, or Enter on the focused item */
  /** A pointer on the item, with `modifiers` held to extend the selection */
  clickItem(label: TextMatch, options: ClickOptions & TextMatchOptions = {}) {
    return this.act({
      name: "clickItem",
      args: options.modifiers ? [label, { modifiers: options.modifiers }] : [label],
      options,
      run: async (interactionType) => {
        const target = this.item(label, options)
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

  /** Clicks a button inside an item, like a row's "Edit" action */
  clickItemButton(label: TextMatch, name: TextMatch) {
    return this.act({
      name: "clickItemButton",
      args: [label, name],
      run: (interactionType) => this.press({ target: this.itemButton(label, name), interactionType }),
    })
  }

  /** Clicks the label with a pointer, which leaves focus just before the grid */
  clickLabel() {
    return this.act({
      name: "clickLabel",
      run: async () => {
        await this.waitFor(this.label)
        await this.driver.click(this.label, { interactionType: "mouse" })
      },
    })
  }

  focusItem(label: TextMatch, options: TextMatchOptions = {}) {
    return this.act({
      name: "focusItem",
      args: [label],
      run: async () => {
        await this.waitFor(this.item(label, options))
        await this.driver.focus(this.item(label, options))
      },
    })
  }

  // Grabbers

  /** Text of the selected items */
  async grabSelectedItems(): Promise<string[]> {
    const items = await this.driver.snapshot(this.items)
    return items.filter((el) => el.attrs["aria-selected"] === "true").map((el) => el.text)
  }

  /** Text of the focused item, or `null` */
  async grabFocusedItem(): Promise<string | null> {
    const items = await this.driver.snapshot(this.items)
    return items.find((el) => el.focused)?.text ?? null
  }

  // Assertions

  seeItemIsSelected(label: TextMatch, options: TextMatchOptions = {}) {
    return this.see({
      name: "seeItemIsSelected",
      args: [label],
      check: async () => {
        const el = await this.first(this.item(label, options))
        return {
          pass: el?.attrs["aria-selected"] === "true" && el.attrs["data-selected"] != null,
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
        return {
          pass: !!el && el.attrs["aria-selected"] !== "true" && el.attrs["data-selected"] == null,
          actual: el ? "item is selected" : "item is not rendered",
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
        return { pass: !!el?.focused, actual: `focused item is ${JSON.stringify(await this.grabFocusedItem())}` }
      },
    })
  }

  dontSeeItemIsFocused(label: TextMatch, options: TextMatchOptions = {}) {
    return this.see({
      name: "dontSeeItemIsFocused",
      args: [label],
      check: async () => {
        const el = await this.first(this.item(label, options))
        return { pass: !!el && !el.focused, actual: el ? "item is focused" : "item is not rendered" }
      },
    })
  }
}
