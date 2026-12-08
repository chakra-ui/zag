import { Model, partSelector } from "../model"
import type { ClickOptions, ElementSnapshot } from "../types"

const root = partSelector("rating-group", "root")
const item = partSelector("rating-group", "item")

const isHalfFilled = (el: ElementSnapshot | undefined) => /--rating-group-item-fill:\s*50%/.test(el?.attrs.style ?? "")

/** Drives a rating group. Items are found by their position, from 1 */
export class RatingGroupModel extends Model {
  static readonly anchor = root
  readonly component = "RatingGroup"

  get rootPart() {
    return this.find({ from: this.root(), name: "root", css: root, self: true })
  }

  get label() {
    return this.find({ from: this.rootPart, name: "label", css: partSelector("rating-group", "label") })
  }

  get control() {
    return this.find({ from: this.rootPart, name: "control", css: partSelector("rating-group", "control") })
  }

  get items() {
    return this.find({ from: this.rootPart, name: "items", css: item })
  }

  item(value: number) {
    return this.find({ from: this.rootPart, name: `item(${value})`, css: `${item}[aria-posinset="${value}"]` })
  }

  get hiddenInput() {
    return this.find({ from: this.rootPart, name: "hiddenInput", css: "input" })
  }

  protected parts() {
    return { label: this.label, control: this.control, items: this.items, hiddenInput: this.hiddenInput }
  }

  // Actions

  /** Clicks the item, which picks its full star */
  clickItem(value: number, options: ClickOptions = {}) {
    return this.act({
      name: "clickItem",
      args: [value],
      options,
      run: async (interactionType) => {
        await this.waitFor(this.item(value))
        await this.driver.click(this.item(value), { ...options, interactionType })
      },
    })
  }

  /** Clicks the item's leading edge, which picks its half star */
  clickItemHalf(value: number, options: ClickOptions = {}) {
    return this.act({
      name: "clickItemHalf",
      args: [value],
      options,
      run: async (interactionType) => {
        const el = await this.waitFor(this.item(value))
        const box = await this.driver.box(this.item(value))
        if (!box) throw new Error(`item(${value}) has no box`)
        const x = el.attrs.dir === "rtl" ? box.width - 2 : 2
        await this.driver.click(this.item(value), { ...options, interactionType, position: { x, y: box.height / 2 } })
      },
    })
  }

  /** Clicks the label, which focuses the checked item */
  clickLabel(options: ClickOptions = {}) {
    return this.act({
      name: "clickLabel",
      options,
      run: async (interactionType) => {
        await this.waitFor(this.label)
        await this.driver.click(this.label, { ...options, interactionType })
      },
    })
  }

  focusItem(value: number) {
    return this.act({
      name: "focusItem",
      args: [value],
      run: async () => {
        await this.waitFor(this.item(value))
        await this.driver.focus(this.item(value))
      },
    })
  }

  hoverItem(value: number) {
    return this.act({
      name: "hoverItem",
      args: [value],
      run: async () => {
        await this.waitFor(this.item(value))
        await this.driver.hover(this.item(value))
      },
    })
  }

  // Grabbers

  /** The hidden input's value */
  async grabValue(): Promise<string | null> {
    return (await this.first(this.hiddenInput))?.value ?? null
  }

  /** Position of the checked item, or `null` */
  async grabCheckedItem(): Promise<number | null> {
    const items = await this.driver.snapshot(this.items)
    const checked = items.find((el) => el.attrs["aria-checked"] === "true")
    return checked ? Number(checked.attrs["aria-posinset"]) : null
  }

  // Assertions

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

  /** The item is the only checked one */
  seeItemIsChecked(value: number) {
    return this.see({
      name: "seeItemIsChecked",
      args: [value],
      check: async () => {
        const items = await this.driver.snapshot(this.items)
        const checked = items.filter((el) => el.attrs["aria-checked"] === "true").map((el) => el.attrs["aria-posinset"])
        return {
          pass: checked.length === 1 && checked[0] === String(value),
          actual: `checked items are ${JSON.stringify(checked)}`,
        }
      },
    })
  }

  dontSeeCheckedItem() {
    return this.see({
      name: "dontSeeCheckedItem",
      check: async () => {
        const checked = await this.grabCheckedItem()
        return { pass: checked == null, actual: `checked item is ${checked}` }
      },
    })
  }

  /** The checked item's accessible label, like `2.5 stars` */
  seeCheckedItemLabel(label: string) {
    return this.see({
      name: "seeCheckedItemLabel",
      args: [label],
      check: async () => {
        const items = await this.driver.snapshot(this.items)
        const actual = items.find((el) => el.attrs["aria-checked"] === "true")?.attrs["aria-label"]
        return { pass: actual === label, actual: `checked item label is ${JSON.stringify(actual)}` }
      },
    })
  }

  seeItemIsHighlighted(value: number) {
    return this.see({
      name: "seeItemIsHighlighted",
      args: [value],
      check: async () => {
        const el = await this.first(this.item(value))
        return { pass: el?.attrs["data-highlighted"] != null, actual: "item is not highlighted" }
      },
    })
  }

  dontSeeItemIsHighlighted(value: number) {
    return this.see({
      name: "dontSeeItemIsHighlighted",
      args: [value],
      check: async () => {
        const el = await this.first(this.item(value))
        return { pass: !!el && el.attrs["data-highlighted"] == null, actual: el ? "item is highlighted" : "no item" }
      },
    })
  }

  /** The item shows a half star */
  seeItemIsHalfFilled(value: number) {
    return this.see({
      name: "seeItemIsHalfFilled",
      args: [value],
      check: async () => {
        const el = await this.first(this.item(value))
        return { pass: isHalfFilled(el), actual: `style is ${JSON.stringify(el?.attrs.style)}` }
      },
    })
  }

  dontSeeItemIsHalfFilled(value: number) {
    return this.see({
      name: "dontSeeItemIsHalfFilled",
      args: [value],
      check: async () => {
        const el = await this.first(this.item(value))
        return { pass: !!el && !isHalfFilled(el), actual: `style is ${JSON.stringify(el?.attrs.style)}` }
      },
    })
  }

  seeItemIsFocused(value: number) {
    return this.see({
      name: "seeItemIsFocused",
      args: [value],
      check: async () => {
        const items = await this.driver.snapshot(this.items)
        const focused = items.find((el) => el.focused)?.attrs["aria-posinset"]
        return { pass: focused === String(value), actual: `focused item is ${focused ?? "none"}` }
      },
    })
  }

  dontSeeItemIsFocused(value: number) {
    return this.see({
      name: "dontSeeItemIsFocused",
      args: [value],
      check: async () => {
        const el = await this.first(this.item(value))
        return { pass: !!el && !el.focused, actual: el ? "item is focused" : "no item" }
      },
    })
  }

  /** The item is the tab stop (`tabindex="0"`) */
  seeItemIsFocusable(value: number) {
    return this.see({
      name: "seeItemIsFocusable",
      args: [value],
      check: async () => {
        const tabindex = (await this.first(this.item(value)))?.attrs.tabindex
        return { pass: tabindex === "0", actual: `tabindex is ${tabindex}` }
      },
    })
  }

  /** The item has no `tabindex`, so it can't take focus */
  dontSeeItemIsFocusable(value: number) {
    return this.see({
      name: "dontSeeItemIsFocusable",
      args: [value],
      check: async () => {
        const el = await this.first(this.item(value))
        return { pass: !!el && el.attrs.tabindex == null, actual: `tabindex is ${el?.attrs.tabindex}` }
      },
    })
  }

  /** The control and every item are marked disabled */
  seeIsDisabled() {
    return this.see({
      name: "seeIsDisabled",
      check: async () => {
        const [control, items] = await Promise.all([this.first(this.control), this.driver.snapshot(this.items)])
        const enabled = items.filter((el) => el.attrs["data-disabled"] == null).length
        return {
          pass: control?.attrs["data-disabled"] != null && items.length > 0 && enabled === 0,
          actual: control?.attrs["data-disabled"] == null ? "control is enabled" : `${enabled} items are enabled`,
        }
      },
    })
  }

  dontSeeIsDisabled() {
    return this.see({
      name: "dontSeeIsDisabled",
      check: async () => {
        const control = await this.first(this.control)
        return { pass: !!control && control.attrs["data-disabled"] == null, actual: "control is disabled" }
      },
    })
  }

  /** Every item is marked read-only */
  seeIsReadOnly() {
    return this.see({
      name: "seeIsReadOnly",
      check: async () => {
        const items = await this.driver.snapshot(this.items)
        const editable = items.filter((el) => el.attrs["data-readonly"] == null).length
        return { pass: items.length > 0 && editable === 0, actual: `${editable} items are not read-only` }
      },
    })
  }

  dontSeeIsReadOnly() {
    return this.see({
      name: "dontSeeIsReadOnly",
      check: async () => {
        const items = await this.driver.snapshot(this.items)
        const readOnly = items.filter((el) => el.attrs["data-readonly"] != null).length
        return { pass: items.length > 0 && readOnly === 0, actual: `${readOnly} items are read-only` }
      },
    })
  }
}
