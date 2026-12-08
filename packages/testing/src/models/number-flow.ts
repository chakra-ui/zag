import { Model, partSelector } from "../model"

const root = partSelector("number-flow", "root")

export type NumberFlowTrend = "up" | "down" | "none"

/**
 * Reads a number flow. The value is the root's accessible name, or the value text when it announces changes; whether a
 * roll is running is the root's `data-state`
 */
export class NumberFlowModel extends Model {
  static readonly anchor = root
  readonly component = "NumberFlow"

  get rootPart() {
    return this.find({ from: this.root(), name: "root", css: root, self: true })
  }

  get valueText() {
    return this.find({ from: this.rootPart, name: "valueText", css: partSelector("number-flow", "value-text") })
  }

  get digits() {
    return this.find({ from: this.rootPart, name: "digits", css: partSelector("number-flow", "digit") })
  }

  protected parts() {
    return { root: this.rootPart, valueText: this.valueText, digits: this.digits }
  }

  // Grabbers

  /** The formatted value assistive tech gets */
  async grabValueText(): Promise<string | null> {
    const [el, text] = await Promise.all([this.first(this.rootPart), this.first(this.valueText)])
    return el?.attrs["aria-label"] ?? text?.text ?? null
  }

  async grabIsSpinning() {
    return (await this.first(this.rootPart))?.attrs["data-state"] === "spinning"
  }

  async grabTrend(): Promise<string | null> {
    return (await this.first(this.rootPart))?.attrs["data-trend"] ?? null
  }

  // Assertions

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

  dontSeeValueText(text: string) {
    return this.see({
      name: "dontSeeValueText",
      args: [text],
      check: async () => ({ pass: (await this.grabValueText()) !== text, actual: `value text is ${text}` }),
    })
  }

  /** A roll is running */
  seeIsSpinning() {
    return this.see({
      name: "seeIsSpinning",
      check: async () => ({ pass: await this.grabIsSpinning(), actual: "number flow is idle" }),
    })
  }

  /** No roll is running */
  dontSeeIsSpinning() {
    return this.see({
      name: "dontSeeIsSpinning",
      check: async () => {
        const el = await this.first(this.rootPart)
        return { pass: el?.attrs["data-state"] === "idle", actual: `data-state is ${el?.attrs["data-state"]}` }
      },
    })
  }

  /** The direction of the current or last roll */
  seeTrend(trend: NumberFlowTrend) {
    return this.see({
      name: "seeTrend",
      args: [trend],
      check: async () => {
        const actual = await this.grabTrend()
        return { pass: actual === trend, actual: `trend is ${actual}` }
      },
    })
  }

  dontSeeTrend(trend: NumberFlowTrend) {
    return this.see({
      name: "dontSeeTrend",
      args: [trend],
      check: async () => ({ pass: (await this.grabTrend()) !== trend, actual: `trend is ${trend}` }),
    })
  }
}
