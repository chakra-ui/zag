import { Model, partSelector } from "../model"
import type { Point } from "../types"

const root = partSelector("angle-slider", "root")

export interface AngleOptions {
  /** 0 at the top, clockwise */
  degrees: number
}

export interface CloseToOptions extends AngleOptions {
  /** How far off the value may be, in degrees */
  within: number
}

export interface ThumbRangeOptions {
  min: number
  max: number
}

export interface DragThumbOptions extends AngleOptions {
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

  get markers() {
    return this.find({ from: this.rootPart, name: "markers", css: partSelector("angle-slider", "marker") })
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

  clickLabel() {
    return this.act({
      name: "clickLabel",
      run: async () => {
        await this.waitFor(this.label)
        await this.driver.click(this.label, { interactionType: "mouse" })
      },
    })
  }

  /** Clicks the control at this angle, which moves the thumb there */
  clickControl(options: AngleOptions) {
    return this.act({
      name: "clickControl",
      args: [options],
      run: async (interactionType) => {
        const { point } = await this.pointAt(options.degrees)
        await this.driver.click(this.control, {
          interactionType: interactionType === "keyboard" ? "mouse" : interactionType,
          position: point,
        })
      },
    })
  }

  /** Drags the thumb to this angle */
  dragThumb(options: DragThumbOptions) {
    const { degrees, grab = { x: 0.5, y: 0.5 } } = options
    return this.act({
      name: "dragThumb",
      args: [options],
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

  /** Presses the control at this angle and leaves the pointer down, until `releasePointer` */
  pressPointerAt(options: AngleOptions) {
    return this.act({
      name: "pressPointerAt",
      args: [options],
      run: async () => {
        const { point } = await this.pointAt(options.degrees)
        await this.driver.movePointerTo(this.control, { position: point })
        await this.driver.pressPointer()
      },
    })
  }

  /** Moves the pointer to this angle, pressed or not */
  movePointerTo(options: AngleOptions) {
    return this.act({
      name: "movePointerTo",
      args: [options],
      run: async () => {
        const { point } = await this.pointAt(options.degrees)
        await this.driver.movePointerTo(this.control, { position: point })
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
  seeValueCloseTo(options: CloseToOptions) {
    const { degrees, within } = options
    return this.see({
      name: "seeValueCloseTo",
      args: [options],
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

  /** What screen readers read as the value: `aria-valuetext` on the thumb */
  seeThumbValueText(text: string) {
    return this.see({
      name: "seeThumbValueText",
      args: [text],
      check: async () => {
        const actual = (await this.first(this.thumb))?.attrs["aria-valuetext"]
        return { pass: actual === text, actual: `thumb value text is ${JSON.stringify(actual ?? null)}` }
      },
    })
  }

  /** The lowest and highest angle the thumb can take, from `aria-valuemin` and `aria-valuemax` */
  seeThumbRange(options: ThumbRangeOptions) {
    const { min, max } = options
    return this.see({
      name: "seeThumbRange",
      args: [options],
      check: async () => {
        const attrs = (await this.first(this.thumb))?.attrs
        return {
          pass: attrs?.["aria-valuemin"] === String(min) && attrs["aria-valuemax"] === String(max),
          actual: `range is ${attrs?.["aria-valuemin"]} to ${attrs?.["aria-valuemax"]}`,
        }
      },
    })
  }

  seeThumbIsDisabled() {
    return this.see({
      name: "seeThumbIsDisabled",
      check: async () => {
        const attrs = (await this.first(this.thumb))?.attrs
        return {
          pass: attrs?.["aria-disabled"] === "true" && attrs["data-disabled"] != null,
          actual: `aria-disabled is ${attrs?.["aria-disabled"]}, data-disabled is ${attrs?.["data-disabled"]}`,
        }
      },
    })
  }

  dontSeeThumbIsDisabled() {
    return this.see({
      name: "dontSeeThumbIsDisabled",
      check: async () => {
        const el = await this.first(this.thumb)
        return {
          pass: !!el && el.attrs["aria-disabled"] == null && el.attrs["data-disabled"] == null,
          actual: el ? "thumb is disabled" : "thumb is not rendered",
        }
      },
    })
  }

  seeThumbIsReadOnly() {
    return this.see({
      name: "seeThumbIsReadOnly",
      check: async () => {
        const attrs = (await this.first(this.thumb))?.attrs
        return {
          pass: attrs?.["aria-readonly"] === "true" && attrs["data-readonly"] != null,
          actual: `aria-readonly is ${attrs?.["aria-readonly"]}, data-readonly is ${attrs?.["data-readonly"]}`,
        }
      },
    })
  }

  dontSeeThumbIsReadOnly() {
    return this.see({
      name: "dontSeeThumbIsReadOnly",
      check: async () => {
        const el = await this.first(this.thumb)
        return {
          pass: !!el && el.attrs["aria-readonly"] == null && el.attrs["data-readonly"] == null,
          actual: el ? "thumb is read-only" : "thumb is not rendered",
        }
      },
    })
  }

  seeThumbIsInvalid() {
    return this.see({
      name: "seeThumbIsInvalid",
      check: async () => {
        const attrs = (await this.first(this.thumb))?.attrs
        return {
          pass: attrs?.["aria-invalid"] === "true" && attrs["data-invalid"] != null,
          actual: `aria-invalid is ${attrs?.["aria-invalid"]}, data-invalid is ${attrs?.["data-invalid"]}`,
        }
      },
    })
  }

  dontSeeThumbIsInvalid() {
    return this.see({
      name: "dontSeeThumbIsInvalid",
      check: async () => {
        const el = await this.first(this.thumb)
        return {
          pass: !!el && el.attrs["aria-invalid"] == null && el.attrs["data-invalid"] == null,
          actual: el ? "thumb is invalid" : "thumb is not rendered",
        }
      },
    })
  }

  /** The root, value text and every marker are marked invalid */
  seeIsInvalid() {
    return this.see({
      name: "seeIsInvalid",
      check: async () => {
        const [el, valueText, markers] = await Promise.all([
          this.first(this.rootPart),
          this.first(this.valueText),
          this.driver.snapshot(this.markers),
        ])
        if (el?.attrs["data-invalid"] == null) return { pass: false, actual: "root is valid" }
        if (valueText && valueText.attrs["data-invalid"] == null) return { pass: false, actual: "value text is valid" }
        const valid = markers.filter((marker) => marker.attrs["data-invalid"] == null)
        return { pass: valid.length === 0, actual: `${valid.length} of ${markers.length} markers are valid` }
      },
    })
  }

  /** None of the root, value text and markers are marked invalid */
  dontSeeIsInvalid() {
    return this.see({
      name: "dontSeeIsInvalid",
      check: async () => {
        const [el, valueText, markers] = await Promise.all([
          this.first(this.rootPart),
          this.first(this.valueText),
          this.driver.snapshot(this.markers),
        ])
        if (!el) return { pass: false, actual: "root is not rendered" }
        if (el.attrs["data-invalid"] != null) return { pass: false, actual: "root is invalid" }
        if (valueText?.attrs["data-invalid"] != null) return { pass: false, actual: "value text is invalid" }
        const invalid = markers.filter((marker) => marker.attrs["data-invalid"] != null)
        return { pass: invalid.length === 0, actual: `${invalid.length} of ${markers.length} markers are invalid` }
      },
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
