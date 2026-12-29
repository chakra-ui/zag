import { Model, partSelector } from "../model"
import type { CallOptions, ClickOptions, InteractionType } from "../types"

const root = partSelector("checkbox", "root")

/** Drives a checkbox through its root label and hidden input */
export class CheckboxModel extends Model {
  static readonly anchor = root
  readonly component = "Checkbox"

  get rootPart() {
    return this.find({ from: this.root(), name: "root", css: root, self: true })
  }

  get control() {
    return this.find({ from: this.rootPart, name: "control", css: partSelector("checkbox", "control") })
  }

  get indicator() {
    return this.find({ from: this.rootPart, name: "indicator", css: partSelector("checkbox", "indicator") })
  }

  get label() {
    return this.find({ from: this.rootPart, name: "label", css: partSelector("checkbox", "label") })
  }

  get input() {
    return this.find({ from: this.rootPart, name: "input", css: "input" })
  }

  protected parts() {
    return {
      root: this.rootPart,
      control: this.control,
      indicator: this.indicator,
      label: this.label,
      input: this.input,
    }
  }

  // Actions

  /** Toggles: a pointer on the control, or Space on the focused input. Pass `force` to click it while disabled */
  click(options: ClickOptions = {}) {
    return this.act({
      name: "click",
      args: options.force ? [{ force: true }] : [],
      options,
      run: (interactionType) => this.toggle(interactionType, options.force),
    })
  }

  /** Checks the checkbox, unless it already is. An indeterminate one becomes checked */
  check(options: CallOptions = {}) {
    return this.act({
      name: "check",
      options,
      run: async (interactionType) => {
        if (!(await this.grabIsChecked())) await this.toggle(interactionType)
      },
    })
  }

  /** Unchecks the checkbox, if it's checked */
  uncheck(options: CallOptions = {}) {
    return this.act({
      name: "uncheck",
      options,
      run: async (interactionType) => {
        if (await this.grabIsChecked()) await this.toggle(interactionType)
      },
    })
  }

  /** Clicks the label with a pointer. Pass `force` to click it while the checkbox is disabled */
  clickLabel(options: ClickOptions = {}) {
    return this.act({
      name: "clickLabel",
      args: options.force ? [{ force: true }] : [],
      options,
      run: async (interactionType) => {
        await this.waitFor(this.label)
        await this.driver.click(this.label, {
          interactionType: interactionType === "keyboard" ? "mouse" : interactionType,
          force: options.force,
        })
      },
    })
  }

  focus() {
    return this.act({
      name: "focus",
      run: async () => {
        await this.waitFor(this.input)
        await this.driver.focus(this.input)
      },
    })
  }

  private async toggle(interactionType: InteractionType, force?: boolean) {
    if (interactionType === "keyboard") {
      await this.waitFor(this.input)
      await this.driver.focus(this.input)
      await this.driver.press(" ", this.input)
      return
    }
    await this.waitFor(this.control)
    await this.driver.click(this.control, { interactionType, force })
  }

  // Grabbers

  /** False while indeterminate */
  async grabIsChecked() {
    return (await this.first(this.input))?.checked === true
  }

  // Assertions

  seeIsChecked() {
    return this.see({ name: "seeIsChecked", check: () => this.checkState("checked") })
  }

  /** Unchecked, not indeterminate */
  seeIsUnchecked() {
    return this.see({ name: "seeIsUnchecked", check: () => this.checkState("unchecked") })
  }

  seeIsIndeterminate() {
    return this.see({ name: "seeIsIndeterminate", check: () => this.checkState("indeterminate") })
  }

  /** The native input and the `data-state` of the parts agree */
  private async checkState(state: "checked" | "unchecked" | "indeterminate") {
    const [input, root, control] = await Promise.all([
      this.first(this.input),
      this.first(this.rootPart),
      this.first(this.control),
    ])
    const inputState = input?.checked === "mixed" ? "indeterminate" : input?.checked ? "checked" : "unchecked"
    const rootState = root?.attrs["data-state"]
    const controlState = control?.attrs["data-state"]
    return {
      pass: !!input && inputState === state && rootState === state && controlState === state,
      actual: `input is ${input ? inputState : "missing"}, root is ${rootState}, control is ${controlState}`,
    }
  }

  seeIndicator() {
    return this.see({
      name: "seeIndicator",
      check: async () => ({ pass: !!(await this.first(this.indicator))?.visible, actual: "indicator is hidden" }),
    })
  }

  dontSeeIndicator() {
    return this.see({
      name: "dontSeeIndicator",
      check: async () => ({ pass: !(await this.first(this.indicator))?.visible, actual: "indicator is visible" }),
    })
  }

  seeIsFocused() {
    return this.see({
      name: "seeIsFocused",
      check: async () => {
        const [input, control] = await Promise.all([this.first(this.input), this.first(this.control)])
        return {
          pass: !!input?.focused && control?.attrs["data-focus"] != null,
          actual: input?.focused ? "control has no data-focus" : "input is not focused",
        }
      },
    })
  }

  dontSeeIsFocused() {
    return this.see({
      name: "dontSeeIsFocused",
      check: async () => {
        const [input, control] = await Promise.all([this.first(this.input), this.first(this.control)])
        return { pass: !input?.focused && control?.attrs["data-focus"] == null, actual: "checkbox is focused" }
      },
    })
  }

  seeIsDisabled() {
    return this.see({
      name: "seeIsDisabled",
      check: async () => {
        const [input, control] = await Promise.all([this.first(this.input), this.first(this.control)])
        return { pass: !!input?.disabled && control?.attrs["data-disabled"] != null, actual: "checkbox is enabled" }
      },
    })
  }

  dontSeeIsDisabled() {
    return this.see({
      name: "dontSeeIsDisabled",
      check: async () => {
        const [input, control] = await Promise.all([this.first(this.input), this.first(this.control)])
        return { pass: !input?.disabled && control?.attrs["data-disabled"] == null, actual: "checkbox is disabled" }
      },
    })
  }

  seeIsReadOnly() {
    return this.see({
      name: "seeIsReadOnly",
      check: async () => {
        const [input, control] = await Promise.all([this.first(this.input), this.first(this.control)])
        return {
          pass: input?.attrs["aria-readonly"] === "true" && control?.attrs["data-readonly"] != null,
          actual: `input has aria-readonly=${input?.attrs["aria-readonly"]}`,
        }
      },
    })
  }

  dontSeeIsReadOnly() {
    return this.see({
      name: "dontSeeIsReadOnly",
      check: async () => {
        const [input, control] = await Promise.all([this.first(this.input), this.first(this.control)])
        return {
          pass: input?.attrs["aria-readonly"] !== "true" && control?.attrs["data-readonly"] == null,
          actual: "checkbox is read-only",
        }
      },
    })
  }

  seeIsInvalid() {
    return this.see({
      name: "seeIsInvalid",
      check: async () => {
        const [input, control] = await Promise.all([this.first(this.input), this.first(this.control)])
        return {
          pass: input?.attrs["aria-invalid"] === "true" && control?.attrs["data-invalid"] != null,
          actual: `input has aria-invalid=${input?.attrs["aria-invalid"]}`,
        }
      },
    })
  }

  dontSeeIsInvalid() {
    return this.see({
      name: "dontSeeIsInvalid",
      check: async () => {
        const [input, control] = await Promise.all([this.first(this.input), this.first(this.control)])
        return {
          pass: input?.attrs["aria-invalid"] !== "true" && control?.attrs["data-invalid"] == null,
          actual: "checkbox is invalid",
        }
      },
    })
  }
}
