import { Model, partSelector } from "../model"
import type { CallOptions, ClickOptions, InteractionType } from "../types"

const root = partSelector("switch", "root")

/** Drives a switch through its root label and hidden input */
export class SwitchModel extends Model {
  static readonly anchor = root
  readonly component = "Switch"

  get rootPart() {
    return this.find({ from: this.root(), name: "root", css: root, self: true })
  }

  get control() {
    return this.find({ from: this.rootPart, name: "control", css: partSelector("switch", "control") })
  }

  get label() {
    return this.find({ from: this.rootPart, name: "label", css: partSelector("switch", "label") })
  }

  get input() {
    return this.find({ from: this.rootPart, name: "input", css: "input" })
  }

  protected parts() {
    return { root: this.rootPart, control: this.control, label: this.label, input: this.input }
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

  /** Turns the switch on, unless it already is */
  check(options: CallOptions = {}) {
    return this.act({
      name: "check",
      options,
      run: async (interactionType) => {
        if (!(await this.grabIsChecked())) await this.toggle(interactionType)
      },
    })
  }

  /** Turns the switch off, unless it already is */
  uncheck(options: CallOptions = {}) {
    return this.act({
      name: "uncheck",
      options,
      run: async (interactionType) => {
        if (await this.grabIsChecked()) await this.toggle(interactionType)
      },
    })
  }

  /** Clicks the label with a pointer. Pass `force` to click it while the switch is disabled */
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

  async grabIsChecked() {
    return !!(await this.first(this.input))?.checked
  }

  // Assertions

  seeIsChecked() {
    return this.see({
      name: "seeIsChecked",
      check: async () => {
        const [input, root] = await Promise.all([this.first(this.input), this.first(this.rootPart)])
        return { pass: !!input?.checked && root?.attrs["data-state"] === "checked", actual: "switch is unchecked" }
      },
    })
  }

  dontSeeIsChecked() {
    return this.see({
      name: "dontSeeIsChecked",
      check: async () => {
        const [input, root] = await Promise.all([this.first(this.input), this.first(this.rootPart)])
        return {
          pass: !!input && !input.checked && root?.attrs["data-state"] !== "checked",
          actual: "switch is checked",
        }
      },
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
        return { pass: !input?.focused && control?.attrs["data-focus"] == null, actual: "switch is focused" }
      },
    })
  }

  seeIsDisabled() {
    return this.see({
      name: "seeIsDisabled",
      check: async () => {
        const [input, control] = await Promise.all([this.first(this.input), this.first(this.control)])
        return { pass: !!input?.disabled && control?.attrs["data-disabled"] != null, actual: "switch is enabled" }
      },
    })
  }

  dontSeeIsDisabled() {
    return this.see({
      name: "dontSeeIsDisabled",
      check: async () => {
        const [input, control] = await Promise.all([this.first(this.input), this.first(this.control)])
        return { pass: !input?.disabled && control?.attrs["data-disabled"] == null, actual: "switch is disabled" }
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
          actual: "switch is read-only",
        }
      },
    })
  }

  seeIsRequired() {
    return this.see({
      name: "seeIsRequired",
      check: async () => {
        const [input, control] = await Promise.all([this.first(this.input), this.first(this.control)])
        return {
          pass: input?.attrs.required != null && control?.attrs["data-required"] != null,
          actual: "switch is optional",
        }
      },
    })
  }

  dontSeeIsRequired() {
    return this.see({
      name: "dontSeeIsRequired",
      check: async () => {
        const [input, control] = await Promise.all([this.first(this.input), this.first(this.control)])
        return {
          pass: input?.attrs.required == null && control?.attrs["data-required"] == null,
          actual: "switch is required",
        }
      },
    })
  }
}
