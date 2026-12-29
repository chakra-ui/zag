import { Model, partSelector } from "../model"
import { formatTextMatch } from "../text"
import type { ClickOptions, TextMatch, TextMatchOptions } from "../types"

const root = partSelector("segmented-control", "root")
const item = partSelector("segmented-control", "item")

/** Drives a segmented control. Items are found by their text: see `TextMatch` */
export class SegmentedControlModel extends Model {
  static readonly anchor = root
  readonly component = "SegmentedControl"

  get rootPart() {
    return this.find({ from: this.root(), name: "root", css: root, self: true })
  }

  get label() {
    return this.find({ from: this.rootPart, name: "label", css: partSelector("segmented-control", "label") })
  }

  get items() {
    return this.find({ from: this.rootPart, name: "items", css: item })
  }

  get indicator() {
    return this.find({ from: this.rootPart, name: "indicator", css: partSelector("segmented-control", "indicator") })
  }

  get hiddenInput() {
    return this.find({
      from: this.rootPart,
      name: "hiddenInput",
      css: partSelector("segmented-control", "hidden-input"),
    })
  }

  item(label: TextMatch, options: TextMatchOptions = {}) {
    return this.find({
      from: this.rootPart,
      name: `item(${formatTextMatch(label)})`,
      css: item,
      text: label,
      ...options,
    })
  }

  protected parts() {
    return { root: this.rootPart, label: this.label, items: this.items, indicator: this.indicator }
  }

  // Actions

  /** Checks an item with a pointer, or Enter on the focused item */
  clickItem(label: TextMatch, options: ClickOptions & TextMatchOptions = {}) {
    return this.act({
      name: "clickItem",
      args: [label],
      options,
      run: async (interactionType) => {
        await this.press({
          target: this.item(label, options),
          interactionType,
          delay: options.delay,
          force: options.force,
        })
      },
    })
  }

  focusItem(label: TextMatch, options: TextMatchOptions = {}) {
    return this.act({
      name: "focusItem",
      args: [label],
      run: async () => {
        const target = this.item(label, options)
        await this.waitFor(target)
        await this.driver.focus(target)
      },
    })
  }

  // Grabbers

  /** The hidden input's value, `""` when nothing is checked */
  async grabValue(): Promise<string | null> {
    return (await this.first(this.hiddenInput))?.value ?? null
  }

  /** Text of the checked item, or `null` */
  async grabCheckedItem(): Promise<string | null> {
    const items = await this.driver.snapshot(this.items)
    return items.find((el) => el.attrs["aria-checked"] === "true")?.text ?? null
  }

  // Assertions

  /** The hidden input holds this value */
  seeValue(value: string) {
    return this.see({
      name: "seeValue",
      args: [value],
      check: async () => {
        const actual = await this.grabValue()
        return { pass: actual === value, actual: `value is ${JSON.stringify(actual)}` }
      },
    })
  }

  /** `aria-checked="true"` and `data-state="checked"` */
  seeItemIsChecked(label: TextMatch, options: TextMatchOptions = {}) {
    return this.see({
      name: "seeItemIsChecked",
      args: [label],
      check: async () => {
        const el = await this.first(this.item(label, options))
        return {
          pass: el?.attrs["aria-checked"] === "true" && el.attrs["data-state"] === "checked",
          actual: `checked item is ${JSON.stringify(await this.grabCheckedItem())}`,
        }
      },
    })
  }

  dontSeeItemIsChecked(label: TextMatch, options: TextMatchOptions = {}) {
    return this.see({
      name: "dontSeeItemIsChecked",
      args: [label],
      check: async () => {
        const el = await this.first(this.item(label, options))
        return {
          pass: !!el && el.attrs["aria-checked"] !== "true" && el.attrs["data-state"] !== "checked",
          actual: el ? "item is checked" : "item is not rendered",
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
        return { pass: !!el?.focused, actual: el ? "item is not focused" : "item is not rendered" }
      },
    })
  }

  /** The item is the group's tab stop: `tabindex="0"` */
  seeItemIsTabbable(label: TextMatch, options: TextMatchOptions = {}) {
    return this.see({
      name: "seeItemIsTabbable",
      args: [label],
      check: async () => {
        const el = await this.first(this.item(label, options))
        return { pass: el?.attrs.tabindex === "0", actual: `tabindex=${el?.attrs.tabindex}` }
      },
    })
  }

  /** `disabled` and `data-disabled` on the item */
  seeItemIsDisabled(label: TextMatch, options: TextMatchOptions = {}) {
    return this.see({
      name: "seeItemIsDisabled",
      args: [label],
      check: async () => {
        const el = await this.first(this.item(label, options))
        return { pass: !!el?.disabled && el.attrs["data-disabled"] != null, actual: "item is enabled" }
      },
    })
  }

  dontSeeItemIsDisabled(label: TextMatch, options: TextMatchOptions = {}) {
    return this.see({
      name: "dontSeeItemIsDisabled",
      args: [label],
      check: async () => {
        const el = await this.first(this.item(label, options))
        return { pass: !!el && !el.disabled && el.attrs["data-disabled"] == null, actual: "item is disabled" }
      },
    })
  }

  /** The indicator is shown */
  seeIndicator() {
    return this.see({
      name: "seeIndicator",
      check: async () => {
        const el = await this.first(this.indicator)
        return { pass: !!el?.visible, actual: el ? "indicator is hidden" : "indicator is not rendered" }
      },
    })
  }

  dontSeeIndicator() {
    return this.see({
      name: "dontSeeIndicator",
      check: async () => {
        const el = await this.first(this.indicator)
        return { pass: !el?.visible, actual: "indicator is shown" }
      },
    })
  }
}
