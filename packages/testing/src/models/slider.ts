import { Model, partSelector } from "../model"
import type { Point } from "../types"

const root = partSelector("slider", "root")
const thumb = partSelector("slider", "thumb")

export interface RangeInset {
  /** Inset from the start edge, in percent of the track */
  start: number
  /** Inset from the end edge, in percent of the track */
  end: number
}

export interface InsetOptions {
  /** How far off each inset may be, in percent. @default 1.5 */
  within?: number | undefined
}

export interface ThumbValueOptions {
  index: number
  value: number
}

export interface ThumbRangeOptions {
  index: number
  min: number
  max: number
}

export interface TrackPositionOptions {
  /** In percent of the track, from its start */
  percent: number
}

export interface PointerPositionOptions extends TrackPositionOptions {
  /** How far off that point, in px, like the edge of a thumb or outside the track */
  offset?: Partial<Point> | undefined
}

export interface DragThumbOptions extends TrackPositionOptions {
  index: number
  /** Pointer moves between press and release. @default 1 */
  steps?: number | undefined
}

/**
 * Drives a slider through its thumbs and control. Positions on the track are in percent from its start (the bottom
 * when vertical), accounting for the thumb staying inside the control
 */
export class SliderModel extends Model {
  static readonly anchor = root
  readonly component = "Slider"

  get rootPart() {
    return this.find({ from: this.root(), name: "root", css: root, self: true })
  }

  get label() {
    return this.find({ from: this.rootPart, name: "label", css: partSelector("slider", "label") })
  }

  get control() {
    return this.find({ from: this.rootPart, name: "control", css: partSelector("slider", "control") })
  }

  get track() {
    return this.find({ from: this.rootPart, name: "track", css: partSelector("slider", "track") })
  }

  get range() {
    return this.find({ from: this.rootPart, name: "range", css: partSelector("slider", "range") })
  }

  get valueText() {
    return this.find({ from: this.rootPart, name: "valueText", css: partSelector("slider", "value-text") })
  }

  get thumbs() {
    return this.find({ from: this.rootPart, name: "thumbs", css: thumb })
  }

  thumb(index = 0) {
    return this.find({ from: this.rootPart, name: `thumb(${index})`, css: `${thumb}[data-index="${index}"]` })
  }

  /** The thumb's hidden input, which carries its value into forms */
  hiddenInput(index = 0) {
    return this.find({ from: this.thumb(index), name: `hiddenInput(${index})`, css: "input" })
  }

  get hiddenInputs() {
    return this.find({ from: this.rootPart, name: "hiddenInputs", css: `${thumb} input` })
  }

  protected parts() {
    return { root: this.rootPart, control: this.control, thumbs: this.thumbs, valueText: this.valueText }
  }

  /** A point on the control at this percent of the track, in px from the control's top-left corner */
  private async pointAt(percent: number) {
    await Promise.all([this.waitFor(this.control), this.waitFor(this.thumb(0))])
    const [box, thumbBox, el] = await Promise.all([
      this.driver.box(this.control),
      this.driver.box(this.thumb(0)),
      this.first(this.thumb(0)),
    ])
    if (!box || !thumbBox) throw new Error("control has no box")
    const fraction = percent / 100
    if (el?.attrs["data-orientation"] === "vertical") {
      const size = box.height - thumbBox.height
      return { box, point: { x: box.width / 2, y: thumbBox.height / 2 + size * (1 - fraction) } }
    }
    const size = box.width - thumbBox.width
    return { box, point: { x: thumbBox.width / 2 + size * fraction, y: box.height / 2 } }
  }

  private async movePointer({ percent, offset }: PointerPositionOptions) {
    const { point } = await this.pointAt(percent)
    const position = { x: point.x + (offset?.x ?? 0), y: point.y + (offset?.y ?? 0) }
    await this.driver.movePointerTo(this.control, { position })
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

  /** Clicks the control at this percent of the track, which moves the closest thumb there */
  clickControl(options: TrackPositionOptions) {
    return this.act({
      name: "clickControl",
      args: [options],
      run: async (interactionType) => {
        const { point } = await this.pointAt(options.percent)
        await this.driver.click(this.control, {
          interactionType: interactionType === "keyboard" ? "mouse" : interactionType,
          position: point,
        })
      },
    })
  }

  rightClickControl(options: TrackPositionOptions) {
    return this.act({
      name: "rightClickControl",
      args: [options],
      run: async () => {
        const { point } = await this.pointAt(options.percent)
        await this.driver.rightClick(this.control, { position: point })
      },
    })
  }

  /** Drags the thumb from its center to this percent of the track */
  dragThumb(options: DragThumbOptions) {
    const { index, percent, steps } = options
    return this.act({
      name: "dragThumb",
      args: [options],
      run: async () => {
        await this.waitFor(this.thumb(index))
        const thumbBox = await this.driver.box(this.thumb(index))
        if (!thumbBox) throw new Error("thumb has no box")
        const { box, point } = await this.pointAt(percent)
        await this.driver.drag(this.thumb(index), {
          from: { x: thumbBox.width / 2, y: thumbBox.height / 2 },
          to: { x: box.x + point.x - thumbBox.x, y: box.y + point.y - thumbBox.y },
          steps,
        })
      },
    })
  }

  /** Presses the control at this percent of the track and leaves the pointer down, until `releasePointer` */
  pressPointerAt(options: PointerPositionOptions) {
    return this.act({
      name: "pressPointerAt",
      args: [options],
      run: async () => {
        await this.movePointer(options)
        await this.driver.pressPointer()
      },
    })
  }

  /** Moves the pointer to this percent of the track, pressed or not. Below 0 or above 100 is past the track's ends */
  movePointerTo(options: PointerPositionOptions) {
    return this.act({
      name: "movePointerTo",
      args: [options],
      run: async () => {
        await this.movePointer(options)
      },
    })
  }

  focusThumb(index = 0) {
    return this.act({
      name: "focusThumb",
      args: index === 0 ? [] : [index],
      run: async () => {
        await this.waitFor(this.thumb(index))
        await this.driver.focus(this.thumb(index))
      },
    })
  }

  // Grabbers

  /** The point at this percent of the track, in px from the viewport's top-left corner */
  async grabPoint({ percent }: TrackPositionOptions): Promise<Point> {
    const { box, point } = await this.pointAt(percent)
    return { x: box.x + point.x, y: box.y + point.y }
  }

  /** `aria-valuenow` on the thumb */
  async grabThumbValue(index = 0): Promise<number | null> {
    const value = (await this.first(this.thumb(index)))?.attrs["aria-valuenow"]
    return value == null ? null : Number(value)
  }

  async grabValueText(): Promise<string | null> {
    return (await this.first(this.valueText))?.text ?? null
  }

  /** The range's inset from the track's start and end edges, in percent */
  async grabRangeInset(): Promise<RangeInset | null> {
    const [box, range, thumbBox, el] = await Promise.all([
      this.driver.box(this.control),
      this.driver.box(this.range),
      this.driver.box(this.thumb(0)),
      this.first(this.control),
    ])
    if (!box || !range || !thumbBox) return null
    const toPercent = (px: number) => {
      if (px <= 0.5) return 0
      if (px >= box.width - 0.5) return 100
      return ((px - thumbBox.width / 2) / (box.width - thumbBox.width)) * 100
    }
    const fromLeft = toPercent(range.x - box.x)
    const fromRight = 100 - toPercent(range.x + range.width - box.x)
    return el?.attrs.dir === "rtl" ? { start: fromRight, end: fromLeft } : { start: fromLeft, end: fromRight }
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

  seeThumbValue(options: ThumbValueOptions) {
    const { index, value } = options
    return this.see({
      name: "seeThumbValue",
      args: [options],
      check: async () => {
        const actual = await this.grabThumbValue(index)
        return { pass: actual === value, actual: `value is ${actual}` }
      },
    })
  }

  dontSeeThumbValue(options: ThumbValueOptions) {
    const { index, value } = options
    return this.see({
      name: "dontSeeThumbValue",
      args: [options],
      check: async () => ({ pass: (await this.grabThumbValue(index)) !== value, actual: `value is ${value}` }),
    })
  }

  /** The slider is marked `data-focus`, as it is while a thumb has focus */
  seeIsFocused() {
    return this.see({
      name: "seeIsFocused",
      check: async () => {
        const el = await this.first(this.rootPart)
        return { pass: el?.attrs["data-focus"] != null, actual: "slider has no data-focus" }
      },
    })
  }

  dontSeeIsFocused() {
    return this.see({
      name: "dontSeeIsFocused",
      check: async () => {
        const el = await this.first(this.rootPart)
        return { pass: !!el && el.attrs["data-focus"] == null, actual: "slider has data-focus" }
      },
    })
  }

  seeThumbIsFocused(index = 0) {
    return this.see({
      name: "seeThumbIsFocused",
      args: index === 0 ? [] : [index],
      check: async () => ({ pass: !!(await this.first(this.thumb(index)))?.focused, actual: "thumb is not focused" }),
    })
  }

  dontSeeThumbIsFocused(index = 0) {
    return this.see({
      name: "dontSeeThumbIsFocused",
      args: index === 0 ? [] : [index],
      check: async () => {
        const el = await this.first(this.thumb(index))
        return { pass: !!el && !el.focused, actual: el ? "thumb is focused" : "thumb is not rendered" }
      },
    })
  }

  seeThumbFocusRing(index = 0) {
    return this.see({
      name: "seeThumbFocusRing",
      args: index === 0 ? [] : [index],
      check: async () => {
        const el = await this.first(this.thumb(index))
        return { pass: !!el?.focusVisible, actual: el?.focused ? "thumb has no focus ring" : "thumb is not focused" }
      },
    })
  }

  /** The thumb is focused, without a focus ring */
  dontSeeThumbFocusRing(index = 0) {
    return this.see({
      name: "dontSeeThumbFocusRing",
      args: index === 0 ? [] : [index],
      check: async () => {
        const el = await this.first(this.thumb(index))
        return {
          pass: !!el?.focused && !el.focusVisible,
          actual: el?.focused ? "thumb has a focus ring" : "thumb is not focused",
        }
      },
    })
  }

  seeThumbIsDragging(index = 0) {
    return this.see({
      name: "seeThumbIsDragging",
      args: index === 0 ? [] : [index],
      check: async () => {
        const el = await this.first(this.thumb(index))
        return { pass: el?.attrs["data-dragging"] != null, actual: "thumb is not dragging" }
      },
    })
  }

  dontSeeThumbIsDragging(index = 0) {
    return this.see({
      name: "dontSeeThumbIsDragging",
      args: index === 0 ? [] : [index],
      check: async () => {
        const el = await this.first(this.thumb(index))
        return {
          pass: !!el && el.attrs["data-dragging"] == null,
          actual: el ? "thumb is dragging" : "thumb is not rendered",
        }
      },
    })
  }

  seeThumbIsInvalid(index = 0) {
    return this.see({
      name: "seeThumbIsInvalid",
      args: index === 0 ? [] : [index],
      check: async () => {
        const attrs = (await this.first(this.thumb(index)))?.attrs
        return {
          pass: attrs?.["aria-invalid"] === "true" && attrs["data-invalid"] != null,
          actual: `aria-invalid is ${attrs?.["aria-invalid"]}, data-invalid is ${attrs?.["data-invalid"]}`,
        }
      },
    })
  }

  dontSeeThumbIsInvalid(index = 0) {
    return this.see({
      name: "dontSeeThumbIsInvalid",
      args: index === 0 ? [] : [index],
      check: async () => {
        const el = await this.first(this.thumb(index))
        return {
          pass: !!el && el.attrs["aria-invalid"] == null && el.attrs["data-invalid"] == null,
          actual: el ? "thumb is invalid" : "thumb is not rendered",
        }
      },
    })
  }

  /** Tab can reach the thumb */
  seeThumbIsTabbable(index = 0) {
    return this.see({
      name: "seeThumbIsTabbable",
      args: index === 0 ? [] : [index],
      check: async () => {
        const tabIndex = (await this.first(this.thumb(index)))?.attrs.tabindex
        return { pass: tabIndex === "0", actual: `tabindex is ${tabIndex}` }
      },
    })
  }

  dontSeeThumbIsTabbable(index = 0) {
    return this.see({
      name: "dontSeeThumbIsTabbable",
      args: index === 0 ? [] : [index],
      check: async () => {
        const el = await this.first(this.thumb(index))
        const tabIndex = el?.attrs.tabindex
        return {
          pass: !!el && (tabIndex == null || tabIndex === "-1"),
          actual: el ? `tabindex is ${tabIndex}` : "thumb is not rendered",
        }
      },
    })
  }

  /** The lowest and highest value the thumb can take, from `aria-valuemin` and `aria-valuemax` */
  seeThumbRange(options: ThumbRangeOptions) {
    const { index, min, max } = options
    return this.see({
      name: "seeThumbRange",
      args: [options],
      check: async () => {
        const attrs = (await this.first(this.thumb(index)))?.attrs
        return {
          pass: attrs?.["aria-valuemin"] === String(min) && attrs["aria-valuemax"] === String(max),
          actual: `range is ${attrs?.["aria-valuemin"]} to ${attrs?.["aria-valuemax"]}`,
        }
      },
    })
  }

  /** The thumb is marked disabled and its hidden input is disabled */
  seeThumbIsDisabled(index = 0) {
    return this.see({
      name: "seeThumbIsDisabled",
      args: index === 0 ? [] : [index],
      check: async () => {
        const [el, input] = await Promise.all([this.first(this.thumb(index)), this.first(this.hiddenInput(index))])
        return {
          pass: el?.attrs["data-disabled"] != null && el.attrs["aria-disabled"] === "true" && !!input?.disabled,
          actual: "thumb is enabled",
        }
      },
    })
  }

  dontSeeThumbIsDisabled(index = 0) {
    return this.see({
      name: "dontSeeThumbIsDisabled",
      args: index === 0 ? [] : [index],
      check: async () => {
        const [el, input] = await Promise.all([this.first(this.thumb(index)), this.first(this.hiddenInput(index))])
        return {
          pass: !!el && el.attrs["aria-disabled"] == null && !!input && input.attrs.disabled == null,
          actual: "thumb is disabled",
        }
      },
    })
  }

  seeThumbIsReadOnly(index = 0) {
    return this.see({
      name: "seeThumbIsReadOnly",
      args: index === 0 ? [] : [index],
      check: async () => {
        const attrs = (await this.first(this.thumb(index)))?.attrs
        const pass = attrs?.["aria-readonly"] === "true" && attrs?.["data-readonly"] != null
        return {
          pass,
          actual: `aria-readonly is ${attrs?.["aria-readonly"]}, data-readonly is ${attrs?.["data-readonly"]}`,
        }
      },
    })
  }

  dontSeeThumbIsReadOnly(index = 0) {
    return this.see({
      name: "dontSeeThumbIsReadOnly",
      args: index === 0 ? [] : [index],
      check: async () => {
        const el = await this.first(this.thumb(index))
        return { pass: !!el && el.attrs["aria-readonly"] !== "true", actual: "thumb is read-only" }
      },
    })
  }

  /** Every hidden input is natively disabled, so no value is submitted */
  seeIsDisabled() {
    return this.see({
      name: "seeIsDisabled",
      check: async () => {
        const inputs = await this.driver.snapshot(this.hiddenInputs)
        return {
          pass: inputs.length > 0 && inputs.every((el) => el.attrs.disabled != null),
          actual: "a hidden input is enabled",
        }
      },
    })
  }

  dontSeeIsDisabled() {
    return this.see({
      name: "dontSeeIsDisabled",
      check: async () => {
        const inputs = await this.driver.snapshot(this.hiddenInputs)
        return {
          pass: inputs.length > 0 && inputs.every((el) => el.attrs.disabled == null),
          actual: "a hidden input is disabled",
        }
      },
    })
  }

  /** The filled range sits at these insets, within `within` percent */
  seeRangeInsetPercent(inset: RangeInset, options: InsetOptions = {}) {
    const within = options.within ?? 1.5
    return this.see({
      name: "seeRangeInsetPercent",
      args: options.within != null ? [inset, { within }] : [inset],
      check: async () => {
        const actual = await this.grabRangeInset()
        const pass =
          !!actual && Math.abs(actual.start - inset.start) <= within && Math.abs(actual.end - inset.end) <= within
        return { pass, actual: `range inset is ${JSON.stringify(actual)}` }
      },
    })
  }

  dontSeeRangeInsetPercent(inset: RangeInset, options: InsetOptions = {}) {
    const within = options.within ?? 1.5
    return this.see({
      name: "dontSeeRangeInsetPercent",
      args: options.within != null ? [inset, { within }] : [inset],
      check: async () => {
        const actual = await this.grabRangeInset()
        const pass =
          !actual || Math.abs(actual.start - inset.start) > within || Math.abs(actual.end - inset.end) > within
        return { pass, actual: `range inset is ${JSON.stringify(actual)}` }
      },
    })
  }
}
