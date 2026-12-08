import { Model, partSelector } from "../model"

const root = partSelector("meter", "root")

export interface RangeOptions {
  min: number
  max: number
}

/** Reads a meter through its root's `meter` role and its indicator */
export class MeterModel extends Model {
  static readonly anchor = root
  readonly component = "Meter"

  get rootPart() {
    return this.find({ from: this.root(), name: "root", css: root, self: true })
  }

  get label() {
    return this.find({ from: this.rootPart, name: "label", css: partSelector("meter", "label") })
  }

  get valueText() {
    return this.find({ from: this.rootPart, name: "valueText", css: partSelector("meter", "value-text") })
  }

  get track() {
    return this.find({ from: this.rootPart, name: "track", css: partSelector("meter", "track") })
  }

  get indicator() {
    return this.find({ from: this.rootPart, name: "indicator", css: partSelector("meter", "indicator") })
  }

  protected parts() {
    return { root: this.rootPart, label: this.label, valueText: this.valueText, indicator: this.indicator }
  }

  // Grabbers

  /** `aria-valuenow`, or `null` when the meter isn't rendered */
  async grabValue(): Promise<number | null> {
    const value = (await this.first(this.rootPart))?.attrs["aria-valuenow"]
    return value == null ? null : Number(value)
  }

  /** `optimal`, `suboptimal` or `least-optimal` */
  async grabValueState(): Promise<string | null> {
    return (await this.first(this.rootPart))?.attrs["data-state"] ?? null
  }

  async grabValueText(): Promise<string | null> {
    return (await this.first(this.valueText))?.text ?? null
  }

  /** The indicator's size along the track, in percent */
  async grabIndicatorPercent(): Promise<number | null> {
    const style = (await this.first(this.indicator))?.attrs.style ?? ""
    const match = style.match(/(?:width|height):\s*(-?[\d.]+)%/)
    return match ? Number(match[1]) : null
  }

  // Assertions

  seeValue(value: number) {
    return this.see({
      name: "seeValue",
      args: [value],
      check: async () => {
        const actual = await this.grabValue()
        return { pass: actual === value, actual: `aria-valuenow is ${actual}` }
      },
    })
  }

  dontSeeValue(value: number) {
    return this.see({
      name: "dontSeeValue",
      args: [value],
      check: async () => ({ pass: (await this.grabValue()) !== value, actual: `aria-valuenow is ${value}` }),
    })
  }

  /** `aria-valuemin` and `aria-valuemax` */
  seeRange({ min, max }: RangeOptions) {
    return this.see({
      name: "seeRange",
      args: [{ min, max }],
      check: async () => {
        const attrs = (await this.first(this.rootPart))?.attrs ?? {}
        return {
          pass: attrs["aria-valuemin"] === String(min) && attrs["aria-valuemax"] === String(max),
          actual: `aria-valuemin=${attrs["aria-valuemin"]} aria-valuemax=${attrs["aria-valuemax"]}`,
        }
      },
    })
  }

  /** The value as assistive technology announces it: `aria-valuetext` */
  seeAccessibleValue(text: string) {
    return this.see({
      name: "seeAccessibleValue",
      args: [text],
      check: async () => {
        const actual = (await this.first(this.rootPart))?.attrs["aria-valuetext"]
        return { pass: actual === text, actual: `aria-valuetext is ${JSON.stringify(actual ?? null)}` }
      },
    })
  }

  /** The visible value text part */
  seeValueText(text: string) {
    return this.see({
      name: "seeValueText",
      args: [text],
      check: async () => {
        const actual = await this.grabValueText()
        return { pass: actual === text, actual: `value text is ${JSON.stringify(actual)}` }
      },
    })
  }

  /** The root and the indicator are in this state: `optimal`, `suboptimal` or `least-optimal` */
  seeValueState(state: string) {
    return this.see({
      name: "seeValueState",
      args: [state],
      check: async () => {
        const [rootEl, indicator] = await Promise.all([this.first(this.rootPart), this.first(this.indicator)])
        const rootState = rootEl?.attrs["data-state"]
        const indicatorState = indicator?.attrs["data-state"]
        return {
          pass: rootState === state && indicatorState === state,
          actual: `root is ${rootState}, indicator is ${indicatorState}`,
        }
      },
    })
  }

  dontSeeValueState(state: string) {
    return this.see({
      name: "dontSeeValueState",
      args: [state],
      check: async () => ({ pass: (await this.grabValueState()) !== state, actual: `meter is ${state}` }),
    })
  }

  seeIndicatorPercent(percent: number) {
    return this.see({
      name: "seeIndicatorPercent",
      args: [percent],
      check: async () => {
        const actual = await this.grabIndicatorPercent()
        return { pass: actual === percent, actual: `indicator is at ${actual}%` }
      },
    })
  }
}
