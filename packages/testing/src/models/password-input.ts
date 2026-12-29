import { Model, partSelector } from "../model"
import type { ClickOptions } from "../types"

const root = partSelector("password-input", "root")

/** Drives a password input through its input and visibility trigger */
export class PasswordInputModel extends Model {
  static readonly anchor = root
  readonly component = "PasswordInput"

  get rootPart() {
    return this.find({ from: this.root(), name: "root", css: root, self: true })
  }

  get label() {
    return this.find({ from: this.rootPart, name: "label", css: partSelector("password-input", "label") })
  }

  get input() {
    return this.find({ from: this.rootPart, name: "input", css: partSelector("password-input", "input") })
  }

  get visibilityTrigger() {
    return this.find({
      from: this.rootPart,
      name: "visibilityTrigger",
      css: partSelector("password-input", "visibility-trigger"),
    })
  }

  protected parts() {
    return { root: this.rootPart, input: this.input, visibilityTrigger: this.visibilityTrigger }
  }

  // Actions

  /** Shows or hides the password: a pointer on the trigger, or Enter on the focused trigger */
  clickVisibilityTrigger(options: ClickOptions = {}) {
    return this.act({
      name: "clickVisibilityTrigger",
      options,
      run: (interactionType) =>
        this.press({ target: this.visibilityTrigger, interactionType, delay: options.delay, force: options.force }),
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

  focusVisibilityTrigger() {
    return this.act({
      name: "focusVisibilityTrigger",
      run: async () => {
        await this.waitFor(this.visibilityTrigger)
        await this.driver.focus(this.visibilityTrigger)
      },
    })
  }

  // Grabbers

  /** Whether the password shows as plain text */
  async grabIsPasswordVisible() {
    return (await this.first(this.input))?.attrs.type === "text"
  }

  async grabValue(): Promise<string | null> {
    return (await this.first(this.input))?.value ?? null
  }

  // Assertions

  /** The input shows the password as plain text */
  seePasswordIsVisible() {
    return this.see({
      name: "seePasswordIsVisible",
      check: async () => {
        const el = await this.first(this.input)
        return { pass: el?.attrs.type === "text", actual: `input type is ${el?.attrs.type}` }
      },
    })
  }

  /** The input masks the password */
  dontSeePasswordIsVisible() {
    return this.see({
      name: "dontSeePasswordIsVisible",
      check: async () => {
        const el = await this.first(this.input)
        return { pass: el?.attrs.type === "password", actual: `input type is ${el?.attrs.type}` }
      },
    })
  }

  seeInputValue(value: string) {
    return this.see({
      name: "seeInputValue",
      args: [value],
      check: async () => {
        const actual = await this.grabValue()
        return { pass: actual === value, actual: `value is ${JSON.stringify(actual)}` }
      },
    })
  }

  seeInputAutocomplete(value: string) {
    return this.see({
      name: "seeInputAutocomplete",
      args: [value],
      check: async () => {
        const actual = (await this.first(this.input))?.attrs.autocomplete
        return { pass: actual === value, actual: `autocomplete=${actual}` }
      },
    })
  }

  seeInputSelection({ start, end }: { start: number; end: number }) {
    return this.see({
      name: "seeInputSelection",
      args: [{ start, end }],
      check: async () => {
        const selection = (await this.first(this.input))?.selection
        return {
          pass: selection?.start === start && selection.end === end,
          actual: `selection is ${JSON.stringify(selection)}`,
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

  seeVisibilityTriggerIsFocused() {
    return this.see({
      name: "seeVisibilityTriggerIsFocused",
      check: async () => ({
        pass: !!(await this.first(this.visibilityTrigger))?.focused,
        actual: "visibility trigger is not focused",
      }),
    })
  }

  dontSeeVisibilityTriggerIsFocused() {
    return this.see({
      name: "dontSeeVisibilityTriggerIsFocused",
      check: async () => ({
        pass: !(await this.first(this.visibilityTrigger))?.focused,
        actual: "visibility trigger is focused",
      }),
    })
  }

  /** The trigger's accessible name, like "Show password" */
  seeVisibilityTriggerLabel(label: string) {
    return this.see({
      name: "seeVisibilityTriggerLabel",
      args: [label],
      check: async () => {
        const el = await this.first(this.visibilityTrigger)
        return { pass: el?.name === label, actual: `trigger is named ${JSON.stringify(el?.name ?? null)}` }
      },
    })
  }

  /** The visibility trigger is a toggle button that is on: the password shows */
  seeVisibilityTriggerIsPressed() {
    return this.see({
      name: "seeVisibilityTriggerIsPressed",
      check: () => this.checkVisibilityTriggerPressed("true"),
    })
  }

  /** The visibility trigger is a toggle button that is off: the password is masked */
  dontSeeVisibilityTriggerIsPressed() {
    return this.see({
      name: "dontSeeVisibilityTriggerIsPressed",
      check: () => this.checkVisibilityTriggerPressed("false"),
    })
  }

  private async checkVisibilityTriggerPressed(value: "true" | "false") {
    const el = await this.first(this.visibilityTrigger)
    if (!el) return { pass: false, actual: "trigger is not rendered" }
    const { "aria-pressed": pressed, "aria-expanded": expanded } = el.attrs
    return {
      pass: el.role === "button" && pressed === value && expanded == null,
      actual: `role=${el.role}, aria-pressed=${pressed}, aria-expanded=${expanded}`,
    }
  }
}
