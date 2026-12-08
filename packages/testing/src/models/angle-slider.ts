import { Model, partSelector } from "../model"
import type { Point } from "../types"

const root = partSelector("angle-slider", "root")

export interface NearOptions {
  /** How far off the value may be, in degrees */
  within: number
}

export interface DragThumbOptions {
  /** Where to grab the thumb, as a fraction of its box. @default { x: 0.5, y: 0.5 } */
  grab?: Point | undefined
}

/** Drives an angle slider through its thumb and control. Angles are in degrees, 0 at the top, clockwise */
export class AngleSliderModel extends Model {
  static readonly anchor = root
  readonly component = "AngleSlider"

  get rootPart() {
    return this.find({ from: this.root(), name: "root", css: root, self: true })
  }

  get label() {
    return this.find({ from: this.rootPart, name: "label", css: partSelector("angle-slider", "label") })
  }

  get control() {
    return this.find({ from: this.rootPart, name: "control", css: partSelector("angle-slider", "control") })
  }

  get thumb() {
    return this.find({ from: this.rootPart, name: "thumb", css: partSelector("angle-slider", "thumb") })
  }

  get valueText() {
    return this.find({ from: this.rootPart, name: "valueText", css: partSelector("angle-slider", "value-text") })
  }

  get hiddenInput() {
    return this.find({ from: this.rootPart, name: "hiddenInput", css: 'input[type="hidden"]' })
  }

  protected parts() {
    return { root: this.rootPart, control: this.control, thumb: this.thumb, valueText: this.valueText }
  }

  /** A point on the control at this angle, in px from the control's top-left corner */
  private async pointAt(degrees: number) {
    await this.waitFor(this.control)
    const box = await this.driver.box(this.control)
    if (!box) throw new Error("control has no box")
    const radius = (Math.min(box.width, box.height) / 2) * 0.8
    const radians = ((degrees - 90) * Math.PI) / 180
    return {
      box,
      point: { x: box.width / 2 + radius * Math.cos(radians), y: box.height / 2 + radius * Math.sin(radians) },
    }
  }

  // Actions

  /** Presses the control at this angle, which moves the thumb there */
  clickControlAtAngle(degrees: number) {
    return this.act({
      name: "clickControlAtAngle",
      args: [degrees],
      run: async (interactionType) => {
        const { point } = await this.pointAt(degrees)
        await this.driver.click(this.control, {
          interactionType: interactionType === "keyboard" ? "mouse" : interactionType,
          position: point,
        })
      },
    })
  }

  /** Drags the thumb to this angle */
  dragThumbTo(degrees: number, options: DragThumbOptions = {}) {
    const grab = options.grab ?? { x: 0.5, y: 0.5 }
    return this.act({
      name: "dragThumbTo",
      args: options.grab ? [degrees, { grab }] : [degrees],
      run: async () => {
        await this.waitFor(this.thumb)
        const thumb = await this.driver.box(this.thumb)
        if (!thumb) throw new Error("thumb has no box")
        const { box, point } = await this.pointAt(degrees)
        await this.driver.drag(this.thumb, {
          from: { x: thumb.width * grab.x, y: thumb.height * grab.y },
          to: { x: box.x + point.x - thumb.x, y: box.y + point.y - thumb.y },
        })
      },
    })
  }

  focusThumb() {
    return this.act({
      name: "focusThumb",
      run: async () => {
        await this.waitFor(this.thumb)
        await this.driver.focus(this.thumb)
      },
    })
  }

  // Grabbers

  /** `aria-valuenow` on the thumb, in degrees */
  async grabValue(): Promise<number | null> {
    const value = (await this.first(this.thumb))?.attrs["aria-valuenow"]
    return value == null ? null : Number(value)
  }

  async grabValueText(): Promise<string | null> {
    return (await this.first(this.valueText))?.text ?? null
  }

  // Assertions

  seeValue(degrees: number) {
    return this.see({
      name: "seeValue",
      args: [degrees],
      check: async () => {
        const actual = await this.grabValue()
        return { pass: actual === degrees, actual: `value is ${actual}` }
      },
    })
  }

  dontSeeValue(degrees: number) {
    return this.see({
      name: "dontSeeValue",
      args: [degrees],
      check: async () => ({ pass: (await this.grabValue()) !== degrees, actual: `value is ${degrees}` }),
    })
  }

  /** The value is within `within` degrees of this angle, for pointer input that can't land exactly */
  seeValueNear(degrees: number, { within }: NearOptions) {
    return this.see({
      name: "seeValueNear",
      args: [degrees, { within }],
      check: async () => {
        const actual = await this.grabValue()
        return { pass: actual != null && Math.abs(actual - degrees) <= within, actual: `value is ${actual}` }
      },
    })
  }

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

  seeThumbIsFocused() {
    return this.see({
      name: "seeThumbIsFocused",
      check: async () => ({ pass: !!(await this.first(this.thumb))?.focused, actual: "thumb is not focused" }),
    })
  }

  /** The hidden input is disabled, so the value isn't submitted */
  seeIsDisabled() {
    return this.see({
      name: "seeIsDisabled",
      check: async () => {
        const [input, el] = await Promise.all([this.first(this.hiddenInput), this.first(this.rootPart)])
        return { pass: !!input?.disabled && el?.attrs["data-disabled"] != null, actual: "angle slider is enabled" }
      },
    })
  }

  dontSeeIsDisabled() {
    return this.see({
      name: "dontSeeIsDisabled",
      check: async () => {
        const [input, el] = await Promise.all([this.first(this.hiddenInput), this.first(this.rootPart)])
        return {
          pass: !!input && !input.disabled && el?.attrs["data-disabled"] == null,
          actual: "angle slider is disabled",
        }
      },
    })
  }
}
