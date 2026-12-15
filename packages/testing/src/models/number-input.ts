import { Model, partSelector } from "../model"
import type { ClickOptions, Point, WheelOptions } from "../types"

const root = partSelector("number-input", "root")

export interface NearOptions {
  /** How far off the value may be. @default 1 */
  within?: number | undefined
}

/**
 * Drives a number input through its text field, steppers and scrubber. The text field shows the formatted value; the
 * hidden input carries the raw number into forms
 */
export class NumberInputModel extends Model {
  static readonly anchor = root
  readonly component = "NumberInput"

  get rootPart() {
    return this.find({ from: this.root(), name: "root", css: root, self: true })
  }

  get label() {
    return this.find({ from: this.rootPart, name: "label", css: partSelector("number-input", "label") })
  }

  get input() {
    return this.find({ from: this.rootPart, name: "input", css: partSelector("number-input", "input") })
  }

  /** The hidden `type="number"` input that carries the value into forms */
  get hiddenInput() {
    return this.find({ from: this.rootPart, name: "hiddenInput", css: 'input[type="number"]' })
  }

  get incrementTrigger() {
    return this.find({
      from: this.rootPart,
      name: "incrementTrigger",
      css: partSelector("number-input", "increment-trigger"),
    })
  }

  get decrementTrigger() {
    return this.find({
      from: this.rootPart,
      name: "decrementTrigger",
      css: partSelector("number-input", "decrement-trigger"),
    })
  }

  get scrubber() {
    return this.find({ from: this.rootPart, name: "scrubber", css: partSelector("number-input", "scrubber") })
  }

  protected parts() {
    return {
      input: this.input,
      hiddenInput: this.hiddenInput,
      incrementTrigger: this.incrementTrigger,
      decrementTrigger: this.decrementTrigger,
    }
  }

  private async inputValue() {
    return (await this.first(this.input))?.value ?? null
  }

  // Actions

  /** Clicks the label, which focuses the text field */
  clickLabel() {
    return this.act({
      name: "clickLabel",
      run: async () => {
        await this.waitFor(this.label)
        await this.driver.click(this.label, { interactionType: "mouse" })
      },
    })
  }

  /** Replaces the text with one input event, like pasting over a full selection */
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

  /** Types into the text field one key at a time, at the caret */
  typeInInput(text: string) {
    return this.act({
      name: "typeInInput",
      args: [text],
      run: async () => {
        await this.waitFor(this.input)
        await this.driver.type(text, this.input)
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

  /** Moves focus off the text field, which parses, clamps and formats the value */
  blurInput() {
    return this.act({
      name: "blurInput",
      run: async () => {
        await this.waitFor(this.input)
        await this.driver.blur(this.input)
      },
    })
  }

  /** Steps up once; a `delay` holds the button down, which keeps stepping */
  clickIncrementTrigger(options: ClickOptions = {}) {
    return this.act({
      name: "clickIncrementTrigger",
      args: options.delay != null ? [{ delay: options.delay }] : [],
      options,
      run: async (interactionType) => {
        await this.waitFor(this.incrementTrigger)
        await this.driver.click(this.incrementTrigger, { interactionType, delay: options.delay, force: options.force })
      },
    })
  }

  /** Steps down once; a `delay` holds the button down, which keeps stepping */
  clickDecrementTrigger(options: ClickOptions = {}) {
    return this.act({
      name: "clickDecrementTrigger",
      args: options.delay != null ? [{ delay: options.delay }] : [],
      options,
      run: async (interactionType) => {
        await this.waitFor(this.decrementTrigger)
        await this.driver.click(this.decrementTrigger, { interactionType, delay: options.delay, force: options.force })
      },
    })
  }

  rightClickIncrementTrigger() {
    return this.act({
      name: "rightClickIncrementTrigger",
      run: async () => {
        await this.waitFor(this.incrementTrigger)
        await this.driver.rightClick(this.incrementTrigger)
      },
    })
  }

  /** Drags the scrubber from its center by `offset` px, a step per few px */
  dragScrubber(offset: Point) {
    return this.act({
      name: "dragScrubber",
      args: [offset],
      run: async () => {
        await this.waitFor(this.scrubber)
        // Hovering scrolls the scrubber into view first
        await this.driver.hover(this.scrubber)
        const box = await this.driver.box(this.scrubber)
        if (!box) throw new Error("scrubber has no box")
        const from = { x: box.width / 2, y: box.height / 2 }
        const steps = Math.max(1, Math.abs(offset.x), Math.abs(offset.y))
        await this.driver.drag(this.scrubber, { from, to: { x: from.x + offset.x, y: from.y + offset.y }, steps })
      },
    })
  }

  /** Turns the mouse wheel over the text field. Steps only while it's focused and `allowMouseWheel` is set */
  wheelInput(options: WheelOptions) {
    return this.act({
      name: "wheelInput",
      args: [options],
      run: async () => {
        await this.waitFor(this.input)
        await this.driver.wheel(this.input, options)
      },
    })
  }

  // Grabbers

  /** The text in the field, formatted */
  async grabInputValue(): Promise<string | null> {
    return this.inputValue()
  }

  /** The raw number the hidden input submits, as text; empty when there is no value */
  async grabFormValue(): Promise<string | null> {
    return (await this.first(this.hiddenInput))?.value ?? null
  }

  // Assertions

  seeInputValue(value: string) {
    return this.see({
      name: "seeInputValue",
      args: [value],
      check: async () => {
        const actual = await this.inputValue()
        return { pass: actual === value, actual: `input value is ${JSON.stringify(actual)}` }
      },
    })
  }

  dontSeeInputValue(value: string) {
    return this.see({
      name: "dontSeeInputValue",
      args: [value],
      check: async () => ({ pass: (await this.inputValue()) !== value, actual: `input value is ${value}` }),
    })
  }

  /** The text field holds a number within `within` of this one */
  seeInputValueNear(value: number, options: NearOptions = {}) {
    const within = options.within ?? 1
    return this.see({
      name: "seeInputValueNear",
      args: options.within != null ? [value, { within }] : [value],
      check: async () => {
        const actual = await this.inputValue()
        return { pass: Math.abs(Number(actual) - value) <= within, actual: `input value is ${JSON.stringify(actual)}` }
      },
    })
  }

  /** The raw number the hidden input submits, like `1.5` while the field shows `$1.50` */
  seeFormValue(value: string) {
    return this.see({
      name: "seeFormValue",
      args: [value],
      check: async () => {
        const actual = await this.grabFormValue()
        return { pass: actual === value, actual: `form value is ${JSON.stringify(actual)}` }
      },
    })
  }

  dontSeeFormValue(value: string) {
    return this.see({
      name: "dontSeeFormValue",
      args: [value],
      check: async () => ({ pass: (await this.grabFormValue()) !== value, actual: `form value is ${value}` }),
    })
  }

  /** The text field is marked `aria-invalid`, like when the value is out of range */
  seeInputIsInvalid() {
    return this.see({
      name: "seeInputIsInvalid",
      check: async () => {
        const invalid = (await this.first(this.input))?.attrs["aria-invalid"]
        return { pass: invalid === "true", actual: `aria-invalid is ${invalid}` }
      },
    })
  }

  dontSeeInputIsInvalid() {
    return this.see({
      name: "dontSeeInputIsInvalid",
      check: async () => {
        const el = await this.first(this.input)
        return { pass: !!el && el.attrs["aria-invalid"] !== "true", actual: "input is invalid" }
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
      check: async () => {
        const el = await this.first(this.input)
        return { pass: !!el && !el.focused, actual: "input is focused" }
      },
    })
  }

  seeInputIsReadOnly() {
    return this.see({
      name: "seeInputIsReadOnly",
      check: async () => {
        const el = await this.first(this.input)
        return { pass: el?.attrs.readonly != null, actual: "input is not read-only" }
      },
    })
  }

  dontSeeInputIsReadOnly() {
    return this.see({
      name: "dontSeeInputIsReadOnly",
      check: async () => {
        const el = await this.first(this.input)
        return { pass: !!el && el.attrs.readonly == null, actual: "input is read-only" }
      },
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
        return { pass: !!el && !el.disabled, actual: "input is disabled" }
      },
    })
  }

  seeIncrementTriggerIsDisabled() {
    return this.see({
      name: "seeIncrementTriggerIsDisabled",
      check: async () => ({
        pass: !!(await this.first(this.incrementTrigger))?.disabled,
        actual: "increment trigger is enabled",
      }),
    })
  }

  dontSeeIncrementTriggerIsDisabled() {
    return this.see({
      name: "dontSeeIncrementTriggerIsDisabled",
      check: async () => {
        const el = await this.first(this.incrementTrigger)
        return { pass: !!el && !el.disabled, actual: "increment trigger is disabled" }
      },
    })
  }

  seeDecrementTriggerIsDisabled() {
    return this.see({
      name: "seeDecrementTriggerIsDisabled",
      check: async () => ({
        pass: !!(await this.first(this.decrementTrigger))?.disabled,
        actual: "decrement trigger is enabled",
      }),
    })
  }

  dontSeeDecrementTriggerIsDisabled() {
    return this.see({
      name: "dontSeeDecrementTriggerIsDisabled",
      check: async () => {
        const el = await this.first(this.decrementTrigger)
        return { pass: !!el && !el.disabled, actual: "decrement trigger is disabled" }
      },
    })
  }
}
