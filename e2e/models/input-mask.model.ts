import { Model } from "@zag-js/testing"
import { playwrightModel } from "@zag-js/testing/playwright"

// Not a machine, so the model lives with the e2e suite instead of in @zag-js/testing

/**
 * Drives an input tracked with `trackInputMask`. The root is the example's `main`, which holds the input and an
 * `output` showing the raw value.
 */
class BaseInputMaskModel extends Model {
  static readonly anchor = "main"
  readonly component = "InputMask"

  get input() {
    return this.find({ from: this.root(), name: "input", css: "input" })
  }

  get rawValue() {
    return this.find({ from: this.root(), name: "rawValue", css: "output" })
  }

  get nextButton() {
    return this.find({ from: this.root(), name: "nextButton", css: "button" })
  }

  protected parts() {
    return { input: this.input, rawValue: this.rawValue }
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

  /** Sets the whole value at once, like autofill */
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

  focusNextButton() {
    return this.act({
      name: "focusNextButton",
      run: () => this.driver.focus(this.nextButton),
    })
  }

  // Grabbers

  /** The value with `|` at the caret */
  async grabCaretText() {
    const input = await this.first(this.input)
    const value = input?.value ?? ""
    const caret = input?.selection?.start ?? value.length
    return value.slice(0, caret) + "|" + value.slice(caret)
  }

  async grabValue() {
    return (await this.first(this.input))?.value ?? null
  }

  async grabRawValue() {
    return (await this.first(this.rawValue))?.text ?? null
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

  /** The value with `|` at the caret, like `(555) 12|4-567` */
  seeCaretText(text: string) {
    return this.see({
      name: "seeCaretText",
      args: [text],
      check: async () => {
        const actual = await this.grabCaretText()
        return { pass: actual === text, actual: `caret text is ${JSON.stringify(actual)}` }
      },
    })
  }

  seeRawValue(value: string) {
    return this.see({
      name: "seeRawValue",
      args: [value],
      check: async () => {
        const actual = await this.grabRawValue()
        return { pass: actual === value, actual: `raw value is ${JSON.stringify(actual)}` }
      },
    })
  }
}

export const InputMaskModel = playwrightModel(BaseInputMaskModel)
export type InputMaskModel = InstanceType<typeof InputMaskModel>
