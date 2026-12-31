import { Model, partSelector } from "../model"
import { formatTextMatch } from "../text"
import type { Box, ClickOptions, InteractionType, TextMatch, TextMatchOptions } from "../types"

const root = partSelector("combobox", "root")
const item = `${partSelector("combobox", "item")}:not([hidden])`
const chip = partSelector("combobox", "chip")

/** The trigger buttons aren't tabbable, so keyboard calls click with a mouse */
const pointerOf = (interactionType: InteractionType) => (interactionType === "keyboard" ? "mouse" : interactionType)

/** Item text without the check marks and quotes around it */
const trimText = (text: string) => text.trim().replace(/^\W+|\W+$/g, "")

const isInside = (inner: Box | null, outer: Box | null) =>
  !!inner &&
  !!outer &&
  inner.y >= outer.y - 1 &&
  inner.y + inner.height <= outer.y + outer.height + 1 &&
  inner.x >= outer.x - 1 &&
  inner.x + inner.width <= outer.x + outer.width + 1

/**
 * Drives a combobox: a text field with a list of options to choose from. The root is the combobox's root part, or an
 * element containing its parts. The list and content are found through the input's `aria-controls`, so portals don't matter.
 */
export class ComboboxModel extends Model {
  static readonly anchor = root
  readonly component = "Combobox"

  get label() {
    return this.find({ from: this.root(), name: "label", css: partSelector("combobox", "label") })
  }

  get input() {
    return this.find({ from: this.root(), name: "input", css: partSelector("combobox", "input") })
  }

  get trigger() {
    return this.find({ from: this.root(), name: "trigger", css: partSelector("combobox", "trigger") })
  }

  get clearTrigger() {
    return this.find({ from: this.root(), name: "clearTrigger", css: partSelector("combobox", "clear-trigger") })
  }

  get content() {
    return this.controlled({ from: this.input, name: "content", css: partSelector("combobox", "content") })
  }

  get list() {
    return this.controlled({ from: this.input, name: "list", css: partSelector("combobox", "list") })
  }

  /** The list, or the content when it's the list itself */
  private get popup() {
    const css = `${partSelector("combobox", "list")}, ${partSelector("combobox", "content")}`
    return this.controlled({ from: this.input, name: "list", css })
  }

  get items() {
    return this.find({ from: this.popup, name: "items", css: item })
  }

  /** An item by its text: see `TextMatch`. Items filtered out with `hidden` don't match */
  item(label: TextMatch, options: TextMatchOptions = {}) {
    return this.find({ from: this.popup, name: `item(${formatTextMatch(label)})`, css: item, text: label, ...options })
  }

  get chipGroup() {
    return this.find({ from: this.root(), name: "chipGroup", css: partSelector("combobox", "chip-group") })
  }

  get chips() {
    return this.find({ from: this.root(), name: "chips", css: chip })
  }

  /** A chip by its text: see `TextMatch` */
  chip(label: TextMatch, options: TextMatchOptions = {}) {
    return this.find({
      from: this.root(),
      name: `chip(${formatTextMatch(label)})`,
      css: chip,
      text: label,
      ...options,
    })
  }

  private get hiddenInputs() {
    return this.find({ from: this.root(), name: "hiddenInputs", css: partSelector("combobox", "hidden-input") })
  }

  protected parts() {
    return { input: this.input, trigger: this.trigger, clearTrigger: this.clearTrigger, content: this.content }
  }

  // Actions

  focusInput() {
    return this.act({
      name: "focusInput",
      run: async () => {
        await this.waitFor(this.input)
        await this.driver.focus(this.input)
      },
    })
  }

  blurInput() {
    return this.act({
      name: "blurInput",
      run: async () => {
        await this.waitFor(this.input)
        await this.driver.blur(this.input)
      },
    })
  }

  clickInput(options: ClickOptions = {}) {
    return this.act({
      name: "clickInput",
      options,
      run: async (interactionType) => {
        await this.waitFor(this.input)
        await this.driver.click(this.input, { interactionType: pointerOf(interactionType), force: options.force })
      },
    })
  }

  /** Replaces the input's text with one input event */
  fillInput(value: string) {
    return this.act({
      name: "fillInput",
      args: [value],
      run: async () => {
        await this.waitFor(this.input)
        await this.driver.fill(this.input, value)
      },
    })
  }

  /** Opens or closes the list with a pointer */
  clickTrigger(options: ClickOptions = {}) {
    return this.act({
      name: "clickTrigger",
      options,
      run: async (interactionType) => {
        if (!options.force) await this.waitFor(this.trigger)
        await this.driver.click(this.trigger, {
          interactionType: pointerOf(interactionType),
          delay: options.delay,
          force: options.force,
        })
      },
    })
  }

  clickClearTrigger(options: ClickOptions = {}) {
    return this.act({
      name: "clickClearTrigger",
      options,
      run: async (interactionType) => {
        await this.waitFor(this.clearTrigger)
        await this.driver.click(this.clearTrigger, {
          interactionType: pointerOf(interactionType),
          delay: options.delay,
          force: options.force,
        })
      },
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

  /** Chooses an item with a pointer. `modifiers` open a link item elsewhere */
  clickItem(label: TextMatch, options: ClickOptions & TextMatchOptions = {}) {
    return this.act({
      name: "clickItem",
      args: [label],
      options,
      run: async (interactionType) => {
        const target = this.item(label, options)
        if (!options.force) await this.waitFor(target)
        await this.driver.click(target, {
          interactionType: pointerOf(interactionType),
          delay: options.delay,
          force: options.force,
          modifiers: options.modifiers,
        })
      },
    })
  }

  hoverItem(label: TextMatch, options: TextMatchOptions = {}) {
    return this.act({
      name: "hoverItem",
      args: [label],
      run: async () => {
        const target = this.item(label, options)
        await this.waitFor(target)
        await this.driver.hover(target)
      },
    })
  }

  /** Moves the pointer off the item, out of the list */
  unhoverItem(label: TextMatch, options: TextMatchOptions = {}) {
    return this.act({
      name: "unhoverItem",
      args: [label],
      run: async () => {
        const target = this.item(label, options)
        await this.waitFor(target)
        await this.driver.unhover(target)
      },
    })
  }

  rightClickItem(label: TextMatch, options: TextMatchOptions = {}) {
    return this.act({
      name: "rightClickItem",
      args: [label],
      run: async () => {
        const target = this.item(label, options)
        await this.waitFor(target)
        await this.driver.rightClick(target)
      },
    })
  }

  /** Presses the chip group, beside the chips at `position` when given */
  clickChipGroup(options: ClickOptions = {}) {
    return this.act({
      name: "clickChipGroup",
      options,
      run: async (interactionType) => {
        await this.waitFor(this.chipGroup)
        await this.driver.click(this.chipGroup, {
          interactionType: pointerOf(interactionType),
          position: options.position,
        })
      },
    })
  }

  clickChipRemoveTrigger(label: TextMatch, options: TextMatchOptions = {}) {
    return this.act({
      name: "clickChipRemoveTrigger",
      args: [label],
      run: async () => {
        const target = this.find({
          from: this.chip(label, options),
          name: `chipRemoveTrigger(${formatTextMatch(label)})`,
          css: partSelector("combobox", "chip-remove-trigger"),
        })
        await this.waitFor(target)
        await this.driver.click(target, { interactionType: "mouse" })
      },
    })
  }

  // Grabbers

  async grabIsOpen() {
    return (await this.first(this.input))?.attrs["aria-expanded"] === "true"
  }

  async grabInputValue() {
    return (await this.first(this.input))?.value ?? null
  }

  /** Text of the shown items */
  async grabItems() {
    const items = await this.driver.snapshot(this.items)
    return items.filter((el) => el.visible).map((el) => trimText(el.text))
  }

  /** Text of the highlighted item, or `null` */
  async grabHighlightedItem(): Promise<string | null> {
    const items = await this.driver.snapshot(this.items)
    const el = items.find((el) => el.attrs["data-highlighted"] != null)
    return el ? trimText(el.text) : null
  }

  async grabChips() {
    const chips = await this.driver.snapshot(this.chips)
    return chips.map((el) => trimText(el.text))
  }

  /** What a form submits: a value per selected item, or the typed text with `allowCustomValue` */
  async grabFormValue(): Promise<string[]> {
    const inputs = await this.driver.snapshot(this.hiddenInputs)
    return inputs.filter((el) => el.attrs.name && !el.disabled).map((el) => el.value ?? "")
  }

  // Assertions

  /** The input is expanded and the content is visible */
  seeContent() {
    return this.see({
      name: "seeContent",
      check: async () => {
        const el = await this.first(this.content)
        return { pass: (await this.grabIsOpen()) && !!el?.visible, actual: "content is closed" }
      },
    })
  }

  dontSeeContent() {
    return this.see({
      name: "dontSeeContent",
      check: async () => {
        const el = await this.first(this.content)
        return { pass: !(await this.grabIsOpen()) && !el?.visible, actual: "content is open" }
      },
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

  /**
   * What a form submits: a value per selected item, in order. `[]` when nothing is submitted, like when disabled.
   * A single combobox without a value submits `[""]`
   */
  seeFormValue(values: string[]) {
    return this.see({
      name: "seeFormValue",
      args: [values],
      check: async () => {
        const actual = await this.grabFormValue()
        return {
          pass: JSON.stringify(actual) === JSON.stringify(values),
          actual: `form value is ${JSON.stringify(actual)}`,
        }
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

  seeInputIsDisabled() {
    return this.see({
      name: "seeInputIsDisabled",
      check: async () => ({ pass: !!(await this.first(this.input))?.disabled, actual: "input is enabled" }),
    })
  }

  dontSeeInputIsDisabled() {
    return this.see({
      name: "dontSeeInputIsDisabled",
      check: async () => {
        const el = await this.first(this.input)
        return { pass: !!el && !el.disabled, actual: el ? "input is disabled" : "input is not rendered" }
      },
    })
  }

  seeInputIsReadOnly() {
    return this.see({
      name: "seeInputIsReadOnly",
      check: async () => ({
        pass: (await this.first(this.input))?.attrs.readonly != null,
        actual: "input is not read-only",
      }),
    })
  }

  seeItem(label: TextMatch, options: TextMatchOptions = {}) {
    return this.see({
      name: "seeItem",
      args: [label],
      check: async () => {
        const el = await this.first(this.item(label, options))
        return { pass: !!el?.visible, actual: el ? "item is hidden" : "item is not rendered" }
      },
    })
  }

  dontSeeItem(label: TextMatch, options: TextMatchOptions = {}) {
    return this.see({
      name: "dontSeeItem",
      args: [label],
      check: async () => ({ pass: !(await this.first(this.item(label, options)))?.visible, actual: "item is visible" }),
    })
  }

  /** The shown items, in order */
  seeItems(labels: string[]) {
    return this.see({
      name: "seeItems",
      args: [labels],
      check: async () => {
        const actual = await this.grabItems()
        const pass = JSON.stringify(actual) === JSON.stringify(labels.map(trimText))
        return { pass, actual: `items are ${JSON.stringify(actual)}` }
      },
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

  /** Some item is highlighted */
  seeHighlightedItem() {
    return this.see({
      name: "seeHighlightedItem",
      check: async () => ({ pass: (await this.grabHighlightedItem()) != null, actual: "no item is highlighted" }),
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

  /** The input's `aria-activedescendant` is the highlighted item */
  seeHighlightedItemIsActiveDescendant() {
    return this.see({
      name: "seeHighlightedItemIsActiveDescendant",
      check: async () => {
        const [field, items] = await Promise.all([this.first(this.input), this.driver.snapshot(this.items)])
        const id = items.find((el) => el.attrs["data-highlighted"] != null)?.attrs.id
        const actual = field?.attrs["aria-activedescendant"]
        return { pass: !!id && actual === id, actual: `aria-activedescendant=${actual}, highlighted id=${id}` }
      },
    })
  }

  /** The item shows as chosen: `data-state="checked"` */
  seeItemIsChecked(label: TextMatch, options: TextMatchOptions = {}) {
    return this.see({
      name: "seeItemIsChecked",
      args: [label],
      check: async () => {
        const el = await this.first(this.item(label, options))
        return {
          pass: el?.attrs["data-state"] === "checked",
          actual: el ? "item is not checked" : "item is not rendered",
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
          pass: !!el && el.attrs["data-state"] !== "checked",
          actual: el ? "item is checked" : "item is not rendered",
        }
      },
    })
  }

  /** The item's `aria-selected` is `true` */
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

  /** The item's `aria-selected` is `false` */
  dontSeeItemIsSelected(label: TextMatch, options: TextMatchOptions = {}) {
    return this.see({
      name: "dontSeeItemIsSelected",
      args: [label],
      check: async () => {
        const el = await this.first(this.item(label, options))
        return {
          pass: el?.attrs["aria-selected"] === "false",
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
          this.driver.box(this.content),
          this.driver.box(this.item(label, options)),
        ])
        return { pass: isInside(itemBox, box), actual: "item is out of view" }
      },
    })
  }

  /** The list is loading: `aria-busy` */
  seeListIsBusy() {
    return this.see({
      name: "seeListIsBusy",
      check: async () => ({
        pass: (await this.first(this.list))?.attrs["aria-busy"] === "true",
        actual: "list is idle",
      }),
    })
  }

  dontSeeListIsBusy() {
    return this.see({
      name: "dontSeeListIsBusy",
      check: async () => {
        const el = await this.first(this.list)
        return { pass: !!el && el.attrs["aria-busy"] == null, actual: el ? "list is busy" : "list is not rendered" }
      },
    })
  }

  /** The chips, in order */
  seeChips(labels: string[]) {
    return this.see({
      name: "seeChips",
      args: [labels],
      check: async () => {
        const actual = await this.grabChips()
        return {
          pass: JSON.stringify(actual) === JSON.stringify(labels),
          actual: `chips are ${JSON.stringify(actual)}`,
        }
      },
    })
  }

  seeChipIsFocused(label: TextMatch, options: TextMatchOptions = {}) {
    return this.see({
      name: "seeChipIsFocused",
      args: [label],
      check: async () => {
        const el = await this.first(this.chip(label, options))
        return { pass: !!el?.focused, actual: el ? "chip is not focused" : "chip is not rendered" }
      },
    })
  }
}
