import { Model, partSelector } from "../model"
import { formatTextMatch } from "../text"
import type { ClickOptions, TextMatch, TextMatchOptions } from "../types"

const root = partSelector("listbox", "root")
const item = partSelector("listbox", "item")

/** Drives a listbox. Items are found by their text: see `TextMatch` */
export class ListboxModel extends Model {
  static readonly anchor = root
  readonly component = "Listbox"

  get rootPart() {
    return this.find({ from: this.root(), name: "root", css: root, self: true })
  }

  get label() {
    return this.find({ from: this.rootPart, name: "label", css: partSelector("listbox", "label") })
  }

  get input() {
    return this.find({ from: this.rootPart, name: "input", css: partSelector("listbox", "input") })
  }

  get content() {
    return this.find({ from: this.rootPart, name: "content", css: partSelector("listbox", "content") })
  }

  /** The element with `role="listbox"` that holds focus and the active descendant */
  get list() {
    return this.find({ from: this.rootPart, name: "list", css: partSelector("listbox", "list") })
  }

  get items() {
    return this.find({ from: this.list, name: "items", css: item })
  }

  item(label: TextMatch, options: TextMatchOptions = {}) {
    return this.find({ from: this.list, name: `item(${formatTextMatch(label)})`, css: item, text: label, ...options })
  }

  protected parts() {
    return { root: this.rootPart, label: this.label, list: this.list }
  }

  // Actions

  /** Selects an item with a pointer */
  clickItem(label: TextMatch, options: ClickOptions & TextMatchOptions = {}) {
    return this.act({
      name: "clickItem",
      args: [label],
      options,
      run: async (interactionType) => {
        const target = this.item(label, options)
        await this.waitFor(target)
        await this.driver.click(target, { interactionType, delay: options.delay, force: options.force })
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

  focusList() {
    return this.act({
      name: "focusList",
      run: async () => {
        await this.waitFor(this.list)
        await this.driver.focus(this.list)
      },
    })
  }

  // Grabbers

  /** The selected items' `data-value`s, in order */
  async grabValue(): Promise<string[]> {
    const items = await this.driver.snapshot(this.items)
    return items.filter((el) => el.attrs["aria-selected"] === "true").map((el) => el.attrs["data-value"] ?? el.text)
  }

  async grabHighlightedItem(): Promise<string | null> {
    const items = await this.driver.snapshot(this.items)
    return items.find((el) => el.attrs["data-highlighted"] != null)?.text ?? null
  }

  // Assertions

  /** The listbox's accessible orientation */
  seeListOrientation(orientation: "horizontal" | "vertical") {
    return this.see({
      name: "seeListOrientation",
      args: [orientation],
      check: async () => {
        const list = await this.first(this.list)
        const actual = list?.attrs["aria-orientation"]
        return {
          pass: list?.role === "listbox" && actual === orientation,
          actual: list ? `role=${list.role}, aria-orientation=${actual}` : "list is not rendered",
        }
      },
    })
  }

  /** The selected items' `data-value`s are exactly these, in order */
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

  seeListIsFocused() {
    return this.see({
      name: "seeListIsFocused",
      check: async () => ({ pass: !!(await this.first(this.list))?.focused, actual: "list is not focused" }),
    })
  }

  seeListFocusRing() {
    return this.see({
      name: "seeListFocusRing",
      check: async () => {
        const el = await this.first(this.list)
        return { pass: !!el?.focusVisible, actual: el?.focused ? "list has no focus ring" : "list is not focused" }
      },
    })
  }

  dontSeeListFocusRing() {
    return this.see({
      name: "dontSeeListFocusRing",
      check: async () => {
        const el = await this.first(this.list)
        return {
          pass: !!el?.focused && !el.focusVisible,
          actual: el?.focused ? "list has a focus ring" : "list is not focused",
        }
      },
    })
  }

  dontSeeListIsFocused() {
    return this.see({
      name: "dontSeeListIsFocused",
      check: async () => ({ pass: !(await this.first(this.list))?.focused, actual: "list is focused" }),
    })
  }

  seeItemIsHighlighted(label: TextMatch, options: TextMatchOptions = {}) {
    return this.see({
      name: "seeItemIsHighlighted",
      args: [label],
      check: async () => {
        const el = await this.first(this.item(label, options))
        return {
          pass: el?.attrs["data-highlighted"] != null,
          actual: `highlighted item is ${JSON.stringify(await this.grabHighlightedItem())}`,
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
        return {
          pass: !!el && el.attrs["aria-selected"] !== "true",
          actual: el ? "item is selected" : "item is not rendered",
        }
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
}
