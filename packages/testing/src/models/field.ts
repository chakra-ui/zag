import { Model, partSelector } from "../model"
import type { ElementSnapshot, Target, TextMatch } from "../types"

const root = partSelector("field", "root")
const control = partSelector("field", "control")
const errorText = partSelector("field", "error-text")
const indicator = partSelector("field", "indicator")

const quote = (value: string) => `"${value.replace(/["\\]/g, "\\$&")}"`

export type IndicatorType = "required" | "invalid" | "valid" | "validating"

/**
 * Drives a field: a label, a control, helper and error text. The control is the one the label points to, so fields
 * with several controls (`target`) work too. State is read from the control's data attributes.
 */
export class FieldModel extends Model {
  static readonly anchor = root
  readonly component = "Field"

  get rootPart() {
    return this.find({ from: this.root(), name: "root", css: root, self: true })
  }

  get label() {
    return this.find({ from: this.rootPart, name: "label", css: partSelector("field", "label") })
  }

  get controls() {
    return this.find({ from: this.rootPart, name: "controls", css: control })
  }

  get errorTexts() {
    return this.find({ from: this.rootPart, name: "errorTexts", css: errorText })
  }

  indicator(type: IndicatorType) {
    return this.find({ from: this.rootPart, name: `indicator(${type})`, css: `${indicator}[data-type=${quote(type)}]` })
  }

  /** The control the label's `for` points to, else the only control */
  async control(): Promise<Target> {
    const id = (await this.first(this.label))?.attrs.for
    const controls = await this.driver.snapshot(this.controls)
    if (id && controls.some((el) => el.attrs.id === id)) {
      return this.find({ from: this.rootPart, name: "control", css: `${control}[id=${quote(id)}]` })
    }
    return this.find({ from: this.rootPart, name: "control", css: control })
  }

  protected parts() {
    return { root: this.rootPart, label: this.label, controls: this.controls, errorTexts: this.errorTexts }
  }

  // Actions

  focusControl() {
    return this.act({
      name: "focusControl",
      run: async () => {
        const target = await this.control()
        await this.waitFor(target)
        await this.driver.focus(target)
      },
    })
  }

  blurControl() {
    return this.act({
      name: "blurControl",
      run: async () => {
        const target = await this.control()
        await this.waitFor(target)
        await this.driver.blur(target)
      },
    })
  }

  /** Replaces the control's value */
  fillControl(value: string) {
    return this.act({
      name: "fillControl",
      args: [value],
      run: async () => {
        const target = await this.control()
        await this.waitFor(target)
        await this.driver.fill(target, value)
      },
    })
  }

  // Grabbers

  /** Text of each visible error */
  async grabErrors() {
    return (await this.driver.snapshot(this.errorTexts)).filter((el) => el.visible).map((el) => el.text)
  }

  // Assertions

  seeControlValue(value: string) {
    return this.see({
      name: "seeControlValue",
      args: [value],
      check: async () => {
        const actual = (await this.first(await this.control()))?.value
        return { pass: actual === value, actual: `value is ${JSON.stringify(actual ?? null)}` }
      },
    })
  }

  /** A visible error, with this text when given */
  seeError(text?: TextMatch) {
    return this.see({
      name: "seeError",
      args: text == null ? [] : [text],
      check: async () => {
        const errors = await this.grabErrors()
        const pass = errors.some(
          (error) => text == null || (text instanceof RegExp ? text.test(error) : error === text),
        )
        return { pass, actual: `errors are ${JSON.stringify(errors)}` }
      },
    })
  }

  dontSeeError() {
    return this.see({
      name: "dontSeeError",
      check: async () => {
        const errors = await this.grabErrors()
        return { pass: errors.length === 0, actual: `errors are ${JSON.stringify(errors)}` }
      },
    })
  }

  /** Every visible error is in the control's `aria-describedby` */
  seeControlIsDescribedByError() {
    return this.see({
      name: "seeControlIsDescribedByError",
      check: async () => {
        const target = await this.control()
        const [el, errors] = await Promise.all([this.first(target), this.driver.snapshot(this.errorTexts)])
        const describedBy = describedIds(el)
        const visible = errors.filter((error) => error.visible).map((error) => error.attrs.id)
        return {
          pass: visible.length > 0 && visible.every((id) => describedBy.includes(id)),
          actual: `aria-describedby=${el?.attrs["aria-describedby"]}, visible errors ${JSON.stringify(visible)}`,
        }
      },
    })
  }

  /** No error, visible or hidden, is in the control's `aria-describedby` */
  dontSeeControlIsDescribedByError() {
    return this.see({
      name: "dontSeeControlIsDescribedByError",
      check: async () => {
        const target = await this.control()
        const [el, errors] = await Promise.all([this.first(target), this.driver.snapshot(this.errorTexts)])
        const describedBy = describedIds(el)
        return {
          pass: !errors.some((error) => describedBy.includes(error.attrs.id)),
          actual: `aria-describedby=${el?.attrs["aria-describedby"]}`,
        }
      },
    })
  }

  /** The label's `for` is a control's id */
  seeControlIsLabelled() {
    return this.see({
      name: "seeControlIsLabelled",
      check: async () => {
        const [label, controls] = await Promise.all([this.first(this.label), this.driver.snapshot(this.controls)])
        const id = label?.attrs.for
        return { pass: !!id && controls.some((el) => el.attrs.id === id), actual: `label for=${id}` }
      },
    })
  }

  seeIndicator(type: IndicatorType) {
    return this.see({
      name: "seeIndicator",
      args: [type],
      check: async () => ({ pass: !!(await this.first(this.indicator(type)))?.visible, actual: "indicator is hidden" }),
    })
  }

  dontSeeIndicator(type: IndicatorType) {
    return this.see({
      name: "dontSeeIndicator",
      args: [type],
      check: async () => ({ pass: !(await this.first(this.indicator(type)))?.visible, actual: "indicator is visible" }),
    })
  }

  /** `aria-invalid` and `data-invalid` on the control */
  seeIsInvalid() {
    return this.see({
      name: "seeIsInvalid",
      check: async () => {
        const el = await this.first(await this.control())
        return {
          pass: el?.attrs["aria-invalid"] === "true" && el.attrs["data-invalid"] != null,
          actual: `aria-invalid=${el?.attrs["aria-invalid"]} data-invalid=${el?.attrs["data-invalid"]}`,
        }
      },
    })
  }

  dontSeeIsInvalid() {
    return this.see({
      name: "dontSeeIsInvalid",
      check: async () => {
        const el = await this.first(await this.control())
        return {
          pass: !!el && el.attrs["aria-invalid"] == null && el.attrs["data-invalid"] == null,
          actual: `aria-invalid=${el?.attrs["aria-invalid"]} data-invalid=${el?.attrs["data-invalid"]}`,
        }
      },
    })
  }

  /** Validated and passing: `data-valid`, which is absent until the field validates */
  seeIsValid() {
    return this.seeControlFlag({ name: "seeIsValid", attr: "data-valid", present: true })
  }

  dontSeeIsValid() {
    return this.seeControlFlag({ name: "dontSeeIsValid", attr: "data-valid", present: false })
  }

  /** The control has focus and `data-focus` */
  seeIsFocused() {
    return this.see({
      name: "seeIsFocused",
      check: async () => {
        const el = await this.first(await this.control())
        return {
          pass: !!el?.focused && el.attrs["data-focus"] != null,
          actual: `focused=${el?.focused} data-focus=${el?.attrs["data-focus"]}`,
        }
      },
    })
  }

  dontSeeIsFocused() {
    return this.see({
      name: "dontSeeIsFocused",
      check: async () => {
        const el = await this.first(await this.control())
        return {
          pass: !!el && !el.focused && el.attrs["data-focus"] == null,
          actual: `focused=${el?.focused} data-focus=${el?.attrs["data-focus"]}`,
        }
      },
    })
  }

  /** The value changed from its initial value */
  seeIsDirty() {
    return this.seeControlFlag({ name: "seeIsDirty", attr: "data-dirty", present: true })
  }

  dontSeeIsDirty() {
    return this.seeControlFlag({ name: "dontSeeIsDirty", attr: "data-dirty", present: false })
  }

  /** The control was focused and then blurred */
  seeIsTouched() {
    return this.seeControlFlag({ name: "seeIsTouched", attr: "data-touched", present: true })
  }

  dontSeeIsTouched() {
    return this.seeControlFlag({ name: "dontSeeIsTouched", attr: "data-touched", present: false })
  }

  seeIsFilled() {
    return this.seeControlFlag({ name: "seeIsFilled", attr: "data-filled", present: true })
  }

  dontSeeIsFilled() {
    return this.seeControlFlag({ name: "dontSeeIsFilled", attr: "data-filled", present: false })
  }

  seeIsDisabled() {
    return this.seeControlFlag({ name: "seeIsDisabled", attr: "data-disabled", present: true })
  }

  dontSeeIsDisabled() {
    return this.seeControlFlag({ name: "dontSeeIsDisabled", attr: "data-disabled", present: false })
  }

  private seeControlFlag({ name, attr, present }: { name: string; attr: string; present: boolean }) {
    return this.see({
      name,
      check: async () => {
        const el = await this.first(await this.control())
        if (!el) return { pass: false, actual: "control is not rendered" }
        return {
          pass: (el.attrs[attr] != null) === present,
          actual: `${attr} is ${el.attrs[attr] == null ? "absent" : "present"}`,
        }
      },
    })
  }
}

function describedIds(el: ElementSnapshot | undefined) {
  return (el?.attrs["aria-describedby"] ?? "").split(" ").filter(Boolean)
}
