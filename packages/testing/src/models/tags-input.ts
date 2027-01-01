import { Model, partSelector } from "../model"
import type { ClickOptions } from "../types"

const root = partSelector("tags-input", "root")
const item = partSelector("tags-input", "item")
const preview = partSelector("tags-input", "item-preview")

export interface CountOptions {
  /** Only count items with this value */
  value?: string | undefined
}

/** Drives a tags input. Items (tags) are found by their value */
export class TagsInputModel extends Model {
  static readonly anchor = root
  readonly component = "TagsInput"

  get rootPart() {
    return this.find({ from: this.root(), name: "root", css: root, self: true })
  }

  get label() {
    return this.find({ from: this.rootPart, name: "label", css: partSelector("tags-input", "label") })
  }

  get control() {
    return this.find({ from: this.rootPart, name: "control", css: partSelector("tags-input", "control") })
  }

  get input() {
    return this.find({ from: this.rootPart, name: "input", css: partSelector("tags-input", "input") })
  }

  get clearTrigger() {
    return this.find({ from: this.rootPart, name: "clearTrigger", css: partSelector("tags-input", "clear-trigger") })
  }

  get items() {
    return this.find({ from: this.rootPart, name: "items", css: item })
  }

  get highlightedItemPreview() {
    return this.find({ from: this.rootPart, name: "highlightedItemPreview", css: `${preview}[data-highlighted]` })
  }

  /** The item with this value; the first one when values repeat */
  item(value: string) {
    return this.find({ from: this.rootPart, name: `item(${JSON.stringify(value)})`, css: itemCss(value) })
  }

  itemPreview(value: string) {
    return this.find({ from: this.item(value), name: `itemPreview(${JSON.stringify(value)})`, css: preview })
  }

  /** The input shown while the item is edited */
  itemInput(value: string) {
    const css = partSelector("tags-input", "item-input")
    return this.find({ from: this.item(value), name: `itemInput(${JSON.stringify(value)})`, css })
  }

  itemRemoveTrigger(value: string) {
    const css = partSelector("tags-input", "item-remove-trigger")
    return this.find({ from: this.item(value), name: `itemRemoveTrigger(${JSON.stringify(value)})`, css })
  }

  protected parts() {
    return { input: this.input, items: this.items, clearTrigger: this.clearTrigger }
  }

  // Actions

  /** Clicks the label, which focuses the input */
  clickLabel() {
    return this.act({
      name: "clickLabel",
      run: async () => {
        await this.waitFor(this.label)
        await this.driver.click(this.label, { interactionType: "mouse" })
      },
    })
  }

  focusInput() {
    return this.act({
      name: "focusInput",
      run: async () => {
        await this.waitFor(this.input)
        await this.driver.focus(this.input)
      },
    })
  }

  /** Types the value into the input and presses Enter */
  addItem(value: string) {
    return this.act({
      name: "addItem",
      args: [value],
      run: async () => {
        await this.waitFor(this.input)
        await this.driver.focus(this.input)
        await this.driver.type(value, this.input)
        await this.driver.settle()
        await this.driver.press("Enter")
      },
    })
  }

  /** A pointer on the control, which focuses the input */
  clickControl(options: ClickOptions = {}) {
    return this.act({
      name: "clickControl",
      options,
      run: async (interactionType) => {
        await this.waitFor(this.control)
        await this.driver.click(this.control, {
          interactionType: interactionType === "keyboard" ? "mouse" : interactionType,
          delay: options.delay,
          force: options.force,
        })
      },
    })
  }

  /** A pointer on the item, which highlights it */
  clickItem(value: string, options: ClickOptions = {}) {
    return this.act({
      name: "clickItem",
      args: [value],
      options,
      run: async (interactionType) => {
        await this.waitFor(this.itemPreview(value))
        await this.driver.click(this.itemPreview(value), {
          interactionType: interactionType === "keyboard" ? "mouse" : interactionType,
          delay: options.delay,
          force: options.force,
        })
      },
    })
  }

  /** Starts editing an editable item */
  doubleClickItem(value: string) {
    return this.act({
      name: "doubleClickItem",
      args: [value],
      run: async () => {
        await this.waitFor(this.itemPreview(value))
        await this.driver.doubleClick(this.itemPreview(value))
      },
    })
  }

  clickItemRemoveTrigger(value: string, options: ClickOptions = {}) {
    return this.act({
      name: "clickItemRemoveTrigger",
      args: [value],
      options,
      run: (interactionType) =>
        this.press({
          target: this.itemRemoveTrigger(value),
          interactionType,
          delay: options.delay,
          force: options.force,
        }),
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

  // Grabbers

  /** The items' texts, in order */
  async grabItems() {
    const texts = await this.driver.snapshot(
      this.find({ from: this.rootPart, name: "itemTexts", css: partSelector("tags-input", "item-text") }),
    )
    return texts.map((el) => el.text)
  }

  async grabInputValue() {
    return (await this.first(this.input))?.value ?? null
  }

  async grabHighlightedItem(): Promise<string | null> {
    return (await this.first(this.highlightedItemPreview))?.text ?? null
  }

  // Assertions

  seeItem(value: string) {
    return this.see({
      name: "seeItem",
      args: [value],
      check: async () => {
        const el = await this.first(this.item(value))
        return { pass: !!el?.visible, actual: el ? "item is hidden" : "item is not rendered" }
      },
    })
  }

  dontSeeItem(value: string) {
    return this.see({
      name: "dontSeeItem",
      args: [value],
      check: async () => ({ pass: !(await this.first(this.item(value)))?.visible, actual: "item is visible" }),
    })
  }

  /** The items are exactly these texts, in order */
  seeItems(texts: string[]) {
    return this.see({
      name: "seeItems",
      args: [texts],
      check: async () => {
        const actual = await this.grabItems()
        return { pass: JSON.stringify(actual) === JSON.stringify(texts), actual: `items are ${JSON.stringify(actual)}` }
      },
    })
  }

  seeNumberOfItems(count: number, options: CountOptions = {}) {
    const target =
      options.value == null
        ? this.items
        : this.find({ from: this.rootPart, name: "items", css: itemCss(options.value) })
    return this.see({
      name: "seeNumberOfItems",
      args: options.value == null ? [count] : [count, options],
      check: async () => {
        const actual = (await this.driver.snapshot(target)).length
        return { pass: actual === count, actual: `${actual} items` }
      },
    })
  }

  seeItemIsHighlighted(value: string) {
    return this.see({
      name: "seeItemIsHighlighted",
      args: [value],
      check: async () => ({
        pass: (await this.first(this.itemPreview(value)))?.attrs["data-highlighted"] != null,
        actual: `highlighted item is ${JSON.stringify(await this.grabHighlightedItem())}`,
      }),
    })
  }

  dontSeeItemIsHighlighted(value: string) {
    return this.see({
      name: "dontSeeItemIsHighlighted",
      args: [value],
      check: async () => ({
        pass: (await this.first(this.itemPreview(value)))?.attrs["data-highlighted"] == null,
        actual: "item is highlighted",
      }),
    })
  }

  /** The highlighted item has this text */
  seeHighlightedItem(text: string) {
    return this.see({
      name: "seeHighlightedItem",
      args: [text],
      check: async () => {
        const actual = await this.grabHighlightedItem()
        return { pass: actual === text, actual: `highlighted item is ${JSON.stringify(actual)}` }
      },
    })
  }

  /** No item is highlighted */
  dontSeeHighlightedItem() {
    return this.see({
      name: "dontSeeHighlightedItem",
      check: async () => {
        const actual = await this.grabHighlightedItem()
        return { pass: actual == null, actual: `highlighted item is ${JSON.stringify(actual)}` }
      },
    })
  }

  seeItemInput(value: string) {
    return this.see({
      name: "seeItemInput",
      args: [value],
      check: async () => ({
        pass: !!(await this.first(this.itemInput(value)))?.visible,
        actual: "item input is hidden",
      }),
    })
  }

  dontSeeItemInput(value: string) {
    return this.see({
      name: "dontSeeItemInput",
      args: [value],
      check: async () => ({
        pass: !(await this.first(this.itemInput(value)))?.visible,
        actual: "item input is visible",
      }),
    })
  }

  seeItemInputIsFocused(value: string) {
    return this.see({
      name: "seeItemInputIsFocused",
      args: [value],
      check: async () => ({
        pass: !!(await this.first(this.itemInput(value)))?.focused,
        actual: "item input is not focused",
      }),
    })
  }

  dontSeeItemInputIsFocused(value: string) {
    return this.see({
      name: "dontSeeItemInputIsFocused",
      args: [value],
      check: async () => ({
        pass: !(await this.first(this.itemInput(value)))?.focused,
        actual: "item input is focused",
      }),
    })
  }

  seeInputValue(value: string) {
    return this.see({
      name: "seeInputValue",
      args: [value],
      check: async () => {
        const actual = await this.grabInputValue()
        return { pass: actual === value, actual: `input value is ${JSON.stringify(actual)}` }
      },
    })
  }

  /** The label is marked `data-focus`, as it is while the input has focus */
  seeLabelIsFocused() {
    return this.see({
      name: "seeLabelIsFocused",
      check: async () => {
        const el = await this.first(this.label)
        return { pass: el?.attrs["data-focus"] != null, actual: "label has no data-focus" }
      },
    })
  }

  dontSeeLabelIsFocused() {
    return this.see({
      name: "dontSeeLabelIsFocused",
      check: async () => {
        const el = await this.first(this.label)
        return { pass: !!el && el.attrs["data-focus"] == null, actual: "label has data-focus" }
      },
    })
  }

  seeInputIsDisabled() {
    return this.see({
      name: "seeInputIsDisabled",
      check: async () => {
        const el = await this.first(this.input)
        return { pass: el?.attrs["data-disabled"] != null, actual: "input is not disabled" }
      },
    })
  }

  dontSeeInputIsDisabled() {
    return this.see({
      name: "dontSeeInputIsDisabled",
      check: async () => {
        const el = await this.first(this.input)
        return { pass: !!el && el.attrs["data-disabled"] == null, actual: "input is disabled" }
      },
    })
  }

  seeInputIsFocused() {
    return this.see({
      name: "seeInputIsFocused",
      check: async () => ({ pass: !!(await this.first(this.input))?.focused, actual: "input is not focused" }),
    })
  }

  dontSeeInputIsFocused() {
    return this.see({
      name: "dontSeeInputIsFocused",
      check: async () => ({ pass: !(await this.first(this.input))?.focused, actual: "input is focused" }),
    })
  }
}

function itemCss(value: string) {
  return `${item}[data-value="${value.replace(/"/g, '\\"')}"]`
}
