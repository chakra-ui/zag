import { Model, partSelector } from "../model"
import type { ClickOptions } from "../types"

const root = partSelector("pin-input", "root")
const input = partSelector("pin-input", "input")

export interface InputValueOptions {
  index: number
  value: string
}

export interface InputEnterKeyHintOptions {
  index: number
  hint: string
}

export interface InputModeOptions {
  index: number
  mode: string
}

/**
 * Drives a pin input. Inputs are found by their `index`, starting at 0, the same index they were rendered with.
 */
export class PinInputModel extends Model {
  static readonly anchor = root
  readonly component = "PinInput"

  get rootPart() {
    return this.find({ from: this.root(), name: "root", css: root, self: true })
  }

  get label() {
    return this.find({ from: this.rootPart, name: "label", css: partSelector("pin-input", "label") })
  }

  get control() {
    return this.find({ from: this.rootPart, name: "control", css: partSelector("pin-input", "control") })
  }

  get inputs() {
    return this.find({ from: this.rootPart, name: "inputs", css: input })
  }

  input(index: number) {
    return this.find({ from: this.rootPart, name: `input(${index})`, css: `${input}[data-index="${index}"]` })
  }

  protected parts() {
    return { root: this.rootPart, control: this.control, inputs: this.inputs }
  }

  // Actions

  /** Clicks the label, which focuses the first empty input */
  clickLabel() {
    return this.act({
      name: "clickLabel",
      run: async () => {
        await this.waitFor(this.label)
        await this.driver.click(this.label, { interactionType: "mouse" })
      },
    })
  }

  clickInput(index: number, options: ClickOptions = {}) {
    return this.act({
      name: "clickInput",
      args: [index],
      options,
      run: async (interactionType) => {
        await this.waitFor(this.input(index))
        await this.driver.click(this.input(index), { ...options, interactionType })
      },
    })
  }

  focusInput(index: number) {
    return this.act({
      name: "focusInput",
      args: [index],
      run: async () => {
        await this.waitFor(this.input(index))
        await this.driver.focus(this.input(index))
      },
    })
  }

  /** Replaces the input's value in one input event, like autofill or typing over a selection */
  fillInput(options: InputValueOptions) {
    const { index, value } = options
    return this.act({
      name: "fillInput",
      args: [options],
      run: async () => {
        await this.waitFor(this.input(index))
        await this.driver.fill(this.input(index), value)
      },
    })
  }

  // Grabbers

  /** Each input's value, in order */
  async grabValue() {
    return (await this.driver.snapshot(this.inputs)).map((el) => el.value ?? "")
  }

  // Assertions

  /** Each input's value, in order */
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

  seeInputValue(options: InputValueOptions) {
    const { index, value } = options
    return this.see({
      name: "seeInputValue",
      args: [options],
      check: async () => {
        const actual = (await this.first(this.input(index)))?.value
        return { pass: actual === value, actual: `value is ${JSON.stringify(actual ?? null)}` }
      },
    })
  }

  seeInputIsFocused(index: number) {
    return this.see({
      name: "seeInputIsFocused",
      args: [index],
      check: async () => {
        const el = await this.first(this.input(index))
        return { pass: !!el?.focused, actual: el ? "input is not focused" : "input is not rendered" }
      },
    })
  }

  dontSeeInputIsFocused(index: number) {
    return this.see({
      name: "dontSeeInputIsFocused",
      args: [index],
      check: async () => ({ pass: !(await this.first(this.input(index)))?.focused, actual: "input is focused" }),
    })
  }

  seeInputIsFilled(index: number) {
    return this.see({
      name: "seeInputIsFilled",
      args: [index],
      check: async () => ({
        pass: (await this.first(this.input(index)))?.attrs["data-filled"] != null,
        actual: "input is not filled",
      }),
    })
  }

  dontSeeInputIsFilled(index: number) {
    return this.see({
      name: "dontSeeInputIsFilled",
      args: [index],
      check: async () => ({
        pass: (await this.first(this.input(index)))?.attrs["data-filled"] == null,
        actual: "input is filled",
      }),
    })
  }

  /** The virtual keyboard's enter key label: `next` or `done` */
  seeInputEnterKeyHint(options: InputEnterKeyHintOptions) {
    const { index, hint } = options
    return this.see({
      name: "seeInputEnterKeyHint",
      args: [options],
      check: async () => {
        const actual = (await this.first(this.input(index)))?.attrs.enterkeyhint
        return { pass: actual === hint, actual: `enterkeyhint=${actual}` }
      },
    })
  }

  seeInputAutocomplete(options: InputValueOptions) {
    const { index, value } = options
    return this.see({
      name: "seeInputAutocomplete",
      args: [options],
      check: async () => {
        const actual = (await this.first(this.input(index)))?.attrs.autocomplete
        return { pass: actual === value, actual: `autocomplete=${actual}` }
      },
    })
  }

  /** The virtual keyboard the input asks for: `numeric` or `text` */
  seeInputMode(options: InputModeOptions) {
    const { index, mode } = options
    return this.see({
      name: "seeInputMode",
      args: [options],
      check: async () => {
        const actual = (await this.first(this.input(index)))?.attrs.inputmode
        return { pass: actual === mode, actual: `inputmode=${actual}` }
      },
    })
  }

  /** The inputs sit in a group named by this label */
  seeControlLabel(label: string) {
    return this.see({
      name: "seeControlLabel",
      args: [label],
      check: async () => {
        const el = await this.first(this.control)
        return {
          pass: el?.role === "group" && el.name === label,
          actual: `role=${el?.role ?? null} name=${JSON.stringify(el?.name ?? null)}`,
        }
      },
    })
  }

  /** The root and every input are marked complete */
  seeIsComplete() {
    return this.see({
      name: "seeIsComplete",
      check: async () => {
        const [rootEl, inputs] = await Promise.all([this.first(this.rootPart), this.driver.snapshot(this.inputs)])
        const pass = rootEl?.attrs["data-complete"] != null && inputs.every((el) => el.attrs["data-complete"] != null)
        return { pass, actual: "not every part has data-complete" }
      },
    })
  }

  dontSeeIsComplete() {
    return this.see({
      name: "dontSeeIsComplete",
      check: async () => ({
        pass: (await this.first(this.rootPart))?.attrs["data-complete"] == null,
        actual: "root has data-complete",
      }),
    })
  }

  /** Focus is on one of the inputs, as the root's `data-focus` says */
  seeIsFocused() {
    return this.see({
      name: "seeIsFocused",
      check: async () => ({
        pass: (await this.first(this.rootPart))?.attrs["data-focus"] != null,
        actual: "root has no data-focus",
      }),
    })
  }

  dontSeeIsFocused() {
    return this.see({
      name: "dontSeeIsFocused",
      check: async () => ({
        pass: (await this.first(this.rootPart))?.attrs["data-focus"] == null,
        actual: "root has data-focus",
      }),
    })
  }

  /** Any input has a value, as the root's `data-filled` says */
  seeIsFilled() {
    return this.see({
      name: "seeIsFilled",
      check: async () => ({
        pass: (await this.first(this.rootPart))?.attrs["data-filled"] != null,
        actual: "root has no data-filled",
      }),
    })
  }

  dontSeeIsFilled() {
    return this.see({
      name: "dontSeeIsFilled",
      check: async () => ({
        pass: (await this.first(this.rootPart))?.attrs["data-filled"] == null,
        actual: "root has data-filled",
      }),
    })
  }

  /** Every input hides its character */
  seeIsMasked() {
    return this.see({
      name: "seeIsMasked",
      check: async () => {
        const inputs = await this.driver.snapshot(this.inputs)
        return {
          pass: inputs.length > 0 && inputs.every((el) => el.attrs.type === "password"),
          actual: `types are ${inputs.map((el) => el.attrs.type).join(",")}`,
        }
      },
    })
  }

  dontSeeIsMasked() {
    return this.see({
      name: "dontSeeIsMasked",
      check: async () => {
        const inputs = await this.driver.snapshot(this.inputs)
        return {
          pass: inputs.every((el) => el.attrs.type !== "password"),
          actual: `types are ${inputs.map((el) => el.attrs.type).join(",")}`,
        }
      },
    })
  }

  seeIsDisabled() {
    return this.see({
      name: "seeIsDisabled",
      check: async () => {
        const inputs = await this.driver.snapshot(this.inputs)
        return { pass: inputs.length > 0 && inputs.every((el) => el.disabled), actual: "an input is enabled" }
      },
    })
  }

  dontSeeIsDisabled() {
    return this.see({
      name: "dontSeeIsDisabled",
      check: async () => {
        const inputs = await this.driver.snapshot(this.inputs)
        return { pass: inputs.every((el) => !el.disabled), actual: "an input is disabled" }
      },
    })
  }
}
