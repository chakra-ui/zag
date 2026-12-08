import { Model, partSelector } from "../model"
import { formatTextMatch } from "../text"
import type { CallOptions, ClickOptions, InteractionType, TextMatch, TextMatchOptions } from "../types"

const root = partSelector("radio-group", "root")
const item = partSelector("radio-group", "item")

/** Drives a radio group. Items are found by their text: see `TextMatch` */
export class RadioGroupModel extends Model {
  static readonly anchor = root
  readonly component = "RadioGroup"

  get rootPart() {
    return this.find({ from: this.root(), name: "root", css: root, self: true })
  }

  get label() {
    return this.find({ from: this.rootPart, name: "label", css: partSelector("radio-group", "label") })
  }

  get items() {
    return this.find({ from: this.rootPart, name: "items", css: item })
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

  itemControl(label: TextMatch, options: TextMatchOptions = {}) {
    const name = `itemControl(${formatTextMatch(label)})`
    return this.find({ from: this.item(label, options), name, css: partSelector("radio-group", "item-control") })
  }

  itemText(label: TextMatch, options: TextMatchOptions = {}) {
    const name = `itemText(${formatTextMatch(label)})`
    return this.find({ from: this.item(label, options), name, css: partSelector("radio-group", "item-text") })
  }

  /** The item's native radio input */
  itemInput(label: TextMatch, options: TextMatchOptions = {}) {
    const name = `itemInput(${formatTextMatch(label)})`
    return this.find({ from: this.item(label, options), name, css: 'input[type="radio"]' })
  }

  protected parts() {
    return { root: this.rootPart, label: this.label, items: this.items }
  }

  // Actions

  /** A pointer on the item, or Space on its focused input */
  clickItem(label: TextMatch, options: ClickOptions & TextMatchOptions = {}) {
    return this.act({
      name: "clickItem",
      args: [label],
      options,
      run: (interactionType) => this.choose(label, interactionType, options),
    })
  }

  /** Checks the item, unless it already is */
  check(label: TextMatch, options: CallOptions & TextMatchOptions = {}) {
    return this.act({
      name: "check",
      args: [label],
      options,
      run: async (interactionType) => {
        if (!(await this.first(this.itemInput(label, options)))?.checked)
          await this.choose(label, interactionType, options)
      },
    })
  }

  /** Focuses the item's input */
  focusItem(label: TextMatch, options: TextMatchOptions = {}) {
    return this.act({
      name: "focusItem",
      args: [label],
      run: async () => {
        await this.waitFor(this.itemInput(label, options))
        await this.driver.focus(this.itemInput(label, options))
      },
    })
  }

  private async choose(label: TextMatch, interactionType: InteractionType, options: ClickOptions & TextMatchOptions) {
    if (interactionType === "keyboard") {
      const input = this.itemInput(label, options)
      await this.waitFor(input)
      await this.driver.focus(input)
      await this.driver.press(" ", input)
      return
    }
    const target = this.item(label, options)
    await this.waitFor(target)
    await this.driver.click(target, { interactionType, delay: options.delay, force: options.force })
  }

  // Grabbers

  /** The checked input's value, or `null` */
  async grabValue(): Promise<string | null> {
    const inputs = await this.driver.snapshot(
      this.find({ from: this.rootPart, name: "inputs", css: 'input[type="radio"]' }),
    )
    return inputs.find((el) => el.checked)?.value ?? null
  }

  /** Text of the checked item, or `null` */
  async grabCheckedItem(): Promise<string | null> {
    const items = await this.driver.snapshot(this.items)
    return items.find((el) => el.attrs["data-state"] === "checked")?.text ?? null
  }

  // Assertions

  /** The root is named by its label part */
  seeIsLabelled() {
    return this.see({
      name: "seeIsLabelled",
      check: async () => {
        const [el, label] = await Promise.all([this.first(this.rootPart), this.first(this.label)])
        const labelledBy = el?.attrs["aria-labelledby"]
        return { pass: !!label?.attrs.id && labelledBy === label.attrs.id, actual: `aria-labelledby=${labelledBy}` }
      },
    })
  }

  /** The item, its text and control are marked checked, and its input is checked */
  seeItemIsChecked(label: TextMatch, options: TextMatchOptions = {}) {
    return this.see({
      name: "seeItemIsChecked",
      args: [label],
      check: async () => {
        const [el, text, control, input] = await Promise.all([
          this.first(this.item(label, options)),
          this.first(this.itemText(label, options)),
          this.first(this.itemControl(label, options)),
          this.first(this.itemInput(label, options)),
        ])
        const states = [el, text, control].map((part) => part?.attrs["data-state"])
        return {
          pass: states.every((state) => state === "checked") && !!input?.checked,
          actual: `checked item is ${JSON.stringify(await this.grabCheckedItem())}, input is ${input?.checked ? "checked" : "unchecked"}`,
        }
      },
    })
  }

  dontSeeItemIsChecked(label: TextMatch, options: TextMatchOptions = {}) {
    return this.see({
      name: "dontSeeItemIsChecked",
      args: [label],
      check: async () => {
        const [el, input] = await Promise.all([
          this.first(this.item(label, options)),
          this.first(this.itemInput(label, options)),
        ])
        return {
          pass: !!el && el.attrs["data-state"] !== "checked" && !input?.checked,
          actual: el ? "item is checked" : "item is not rendered",
        }
      },
    })
  }

  /** The item's input has focus and its control is marked focused */
  seeItemIsFocused(label: TextMatch, options: TextMatchOptions = {}) {
    return this.see({
      name: "seeItemIsFocused",
      args: [label],
      check: async () => {
        const [input, control] = await Promise.all([
          this.first(this.itemInput(label, options)),
          this.first(this.itemControl(label, options)),
        ])
        return {
          pass: !!input?.focused && control?.attrs["data-focus"] != null,
          actual: input?.focused ? "control has no data-focus" : "input is not focused",
        }
      },
    })
  }

  dontSeeItemIsFocused(label: TextMatch, options: TextMatchOptions = {}) {
    return this.see({
      name: "dontSeeItemIsFocused",
      args: [label],
      check: async () => {
        const input = await this.first(this.itemInput(label, options))
        return { pass: !!input && !input.focused, actual: input ? "input is focused" : "input is not rendered" }
      },
    })
  }

  /** The item's control shows a keyboard focus ring */
  seeItemIsFocusVisible(label: TextMatch, options: TextMatchOptions = {}) {
    return this.see({
      name: "seeItemIsFocusVisible",
      args: [label],
      check: async () => {
        const control = await this.first(this.itemControl(label, options))
        return { pass: control?.attrs["data-focus-visible"] != null, actual: "control has no data-focus-visible" }
      },
    })
  }

  dontSeeItemIsFocusVisible(label: TextMatch, options: TextMatchOptions = {}) {
    return this.see({
      name: "dontSeeItemIsFocusVisible",
      args: [label],
      check: async () => {
        const control = await this.first(this.itemControl(label, options))
        return {
          pass: !!control && control.attrs["data-focus-visible"] == null,
          actual: "control has data-focus-visible",
        }
      },
    })
  }

  seeItemIsDisabled(label: TextMatch, options: TextMatchOptions = {}) {
    return this.see({
      name: "seeItemIsDisabled",
      args: [label],
      check: async () => {
        const [input, control] = await Promise.all([
          this.first(this.itemInput(label, options)),
          this.first(this.itemControl(label, options)),
        ])
        return { pass: !!input?.disabled && control?.attrs["data-disabled"] != null, actual: "item is enabled" }
      },
    })
  }

  dontSeeItemIsDisabled(label: TextMatch, options: TextMatchOptions = {}) {
    return this.see({
      name: "dontSeeItemIsDisabled",
      args: [label],
      check: async () => {
        const [input, control] = await Promise.all([
          this.first(this.itemInput(label, options)),
          this.first(this.itemControl(label, options)),
        ])
        return {
          pass: !!input && !input.disabled && control?.attrs["data-disabled"] == null,
          actual: "item is disabled",
        }
      },
    })
  }
}
