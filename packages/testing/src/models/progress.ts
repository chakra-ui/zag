import { Model, partSelector } from "../model"

const root = partSelector("progress", "root")

export interface RangeOptions {
  min: number
  max: number
}

/** Reads a linear or circular progress through its `progressbar`: the track or the circle */
export class ProgressModel extends Model {
  static readonly anchor = root
  readonly component = "Progress"

  get rootPart() {
    return this.find({ from: this.root(), name: "root", css: root, self: true })
  }

  /** The element with the `progressbar` role */
  get bar() {
    return this.find({ from: this.rootPart, name: "bar", css: '[role="progressbar"]' })
  }

  get label() {
    return this.find({ from: this.rootPart, name: "label", css: partSelector("progress", "label") })
  }

  get valueText() {
    return this.find({ from: this.rootPart, name: "valueText", css: partSelector("progress", "value-text") })
  }

  get range() {
    return this.find({ from: this.rootPart, name: "range", css: partSelector("progress", "range") })
  }

  get circleRange() {
    return this.find({ from: this.rootPart, name: "circleRange", css: partSelector("progress", "circle-range") })
  }

  protected parts() {
    return { root: this.rootPart, bar: this.bar, label: this.label, valueText: this.valueText, range: this.range }
  }

  // Grabbers

  /** `aria-valuenow`, or `null` when indeterminate */
  async grabValue(): Promise<number | null> {
    const value = (await this.first(this.bar))?.attrs["aria-valuenow"]
    return value == null ? null : Number(value)
  }

  /** `loading`, `complete` or `indeterminate` */
  async grabState(): Promise<string | null> {
    return (await this.first(this.bar))?.attrs["data-state"] ?? null
  }

  async grabValueText(): Promise<string | null> {
    return (await this.first(this.valueText))?.text ?? null
  }

  /** The linear range's size along the track, in percent, or `null` when it has none */
  async grabRangePercent(): Promise<number | null> {
    const style = (await this.first(this.range))?.attrs.style ?? ""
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
        const attrs = (await this.first(this.bar))?.attrs ?? {}
        return {
          pass: attrs["aria-valuemin"] === String(min) && attrs["aria-valuemax"] === String(max),
          actual: `aria-valuemin=${attrs["aria-valuemin"]} aria-valuemax=${attrs["aria-valuemax"]}`,
        }
      },
    })
  }

  /** The bar's accessible name */
  seeAccessibleName(name: string) {
    return this.see({
      name: "seeAccessibleName",
      args: [name],
      check: async () => {
        const el = await this.first(this.bar)
        return { pass: el?.name === name, actual: `name is ${JSON.stringify(el?.name ?? null)}` }
      },
    })
  }

  /** The value as assistive technology announces it: `aria-valuetext` */
  seeAccessibleValue(text: string) {
    return this.see({
      name: "seeAccessibleValue",
      args: [text],
      check: async () => {
        const actual = (await this.first(this.bar))?.attrs["aria-valuetext"]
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

  /** The bar and the range are in this state: `loading`, `complete` or `indeterminate` */
  seeState(state: string) {
    return this.see({
      name: "seeState",
      args: [state],
      check: async () => {
        const [bar, range, circleRange] = await Promise.all([
          this.first(this.bar),
          this.first(this.range),
          this.first(this.circleRange),
        ])
        const barState = bar?.attrs["data-state"]
        const rangeState = (range ?? circleRange)?.attrs["data-state"]
        return {
          pass: barState === state && rangeState === state,
          actual: `bar is ${barState}, range is ${rangeState}`,
        }
      },
    })
  }

  dontSeeState(state: string) {
    return this.see({
      name: "dontSeeState",
      args: [state],
      check: async () => ({ pass: (await this.grabState()) !== state, actual: `progress is ${state}` }),
    })
  }

  /** No value is reported and the linear range has no size */
  seeIsIndeterminate() {
    return this.see({
      name: "seeIsIndeterminate",
      check: async () => {
        const [bar, percent] = await Promise.all([this.first(this.bar), this.grabRangePercent()])
        const attrs = bar?.attrs ?? {}
        return {
          pass:
            attrs["data-state"] === "indeterminate" &&
            attrs["aria-valuenow"] == null &&
            attrs["aria-valuetext"] == null &&
            percent == null,
          actual: `data-state=${attrs["data-state"]} aria-valuenow=${attrs["aria-valuenow"]} aria-valuetext=${attrs["aria-valuetext"]} range=${percent}%`,
        }
      },
    })
  }

  dontSeeIsIndeterminate() {
    return this.see({
      name: "dontSeeIsIndeterminate",
      check: async () => ({ pass: (await this.grabState()) !== "indeterminate", actual: "progress is indeterminate" }),
    })
  }

  seeRangePercent(percent: number) {
    return this.see({
      name: "seeRangePercent",
      args: [percent],
      check: async () => {
        const actual = await this.grabRangePercent()
        return { pass: actual === percent, actual: `range is at ${actual}%` }
      },
    })
  }
}
