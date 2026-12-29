import { Model, partSelector } from "../model"
import type { Box, ClickOptions, Point } from "../types"

const root = partSelector("color-picker", "root")

export type ColorChannel =
  | "hex"
  | "red"
  | "green"
  | "blue"
  | "alpha"
  | "hue"
  | "saturation"
  | "lightness"
  | "brightness"
  | "chroma"
  | "luminance"
  | "a"
  | "b"

export interface ChannelInputOptions {
  /** Where the input sits: the always-visible control, or the popup content. Defaults to the first anywhere */
  within?: "control" | "content" | undefined
}

export interface SwatchOptions {
  /** The swatch trigger's color value, like `#EF4444` */
  value?: string | undefined
  /** The swatch trigger's position, when no value is given. @default 0 */
  index?: number | undefined
}

const byChannel = (part: string, channel: string) => `${partSelector("color-picker", part)}[data-channel="${channel}"]`

export interface ChannelSliderPointOptions {
  channel: ColorChannel
  /** A fraction of the track, from its left, or from its bottom when vertical */
  at: number
}

export interface AreaThumbAtOptions extends Point {
  /** How far off it can be. @default 0.02 */
  within?: number | undefined
}

export interface ChannelSliderThumbAtOptions extends ChannelSliderPointOptions {
  /** How far off it can be. @default 0.05 */
  within?: number | undefined
}

/**
 * Drives a color picker through its trigger, area, channel sliders, channel inputs and swatches. The popup content
 * renders inside the root; inline pickers have no trigger
 */
export class ColorPickerModel extends Model {
  static readonly anchor = root
  readonly component = "ColorPicker"

  get rootPart() {
    return this.find({ from: this.root(), name: "root", css: root, self: true })
  }

  get control() {
    return this.find({ from: this.rootPart, name: "control", css: partSelector("color-picker", "control") })
  }

  get label() {
    return this.find({ from: this.rootPart, name: "label", css: partSelector("color-picker", "label") })
  }

  get formatTrigger() {
    return this.find({
      from: this.rootPart,
      name: "formatTrigger",
      css: partSelector("color-picker", "format-trigger"),
    })
  }

  get trigger() {
    return this.find({ from: this.rootPart, name: "trigger", css: partSelector("color-picker", "trigger") })
  }

  get content() {
    return this.find({ from: this.rootPart, name: "content", css: partSelector("color-picker", "content") })
  }

  get area() {
    return this.find({ from: this.rootPart, name: "area", css: partSelector("color-picker", "area") })
  }

  get areaThumb() {
    return this.find({ from: this.rootPart, name: "areaThumb", css: partSelector("color-picker", "area-thumb") })
  }

  get valueText() {
    return this.find({ from: this.rootPart, name: "valueText", css: partSelector("color-picker", "value-text") })
  }

  get eyeDropperTrigger() {
    return this.find({
      from: this.rootPart,
      name: "eyeDropperTrigger",
      css: partSelector("color-picker", "eye-dropper-trigger"),
    })
  }

  channelInput(channel: ColorChannel, options: ChannelInputOptions = {}) {
    const from =
      options.within === "control" ? this.control : options.within === "content" ? this.content : this.rootPart
    const name = options.within ? `channelInput(${channel}, ${options.within})` : `channelInput(${channel})`
    return this.find({ from, name, css: byChannel("channel-input", channel) })
  }

  /** The channel inputs other than hex, in order */
  private get channelInputs() {
    const css = `${partSelector("color-picker", "channel-input")}:not([data-channel="hex"])`
    return this.find({ from: this.rootPart, name: "channelInputs", css })
  }

  channelSliderLabel(channel: ColorChannel) {
    return this.find({
      from: this.rootPart,
      name: `channelSliderLabel(${channel})`,
      css: byChannel("channel-slider-label", channel),
    })
  }

  channelSliderTrack(channel: ColorChannel) {
    return this.find({
      from: this.rootPart,
      name: `channelSliderTrack(${channel})`,
      css: byChannel("channel-slider-track", channel),
    })
  }

  channelSliderThumb(channel: ColorChannel) {
    return this.find({
      from: this.rootPart,
      name: `channelSliderThumb(${channel})`,
      css: byChannel("channel-slider-thumb", channel),
    })
  }

  channelSliderValueText(channel: ColorChannel) {
    return this.find({
      from: this.rootPart,
      name: `channelSliderValueText(${channel})`,
      css: byChannel("channel-slider-value-text", channel),
    })
  }

  get swatchTriggers() {
    return this.find({
      from: this.rootPart,
      name: "swatchTriggers",
      css: partSelector("color-picker", "swatch-trigger"),
    })
  }

  swatchTrigger(options: SwatchOptions = {}) {
    const css = partSelector("color-picker", "swatch-trigger")
    if (options.value != null) {
      return this.find({
        from: this.rootPart,
        name: `swatchTrigger(${options.value})`,
        css: `${css}[data-value="${options.value}"]`,
      })
    }
    const index = options.index ?? 0
    return this.find({
      from: this.rootPart,
      name: `swatchTrigger(${index})`,
      css: `${css}:nth-child(${index + 1} of ${css})`,
    })
  }

  protected parts() {
    return { root: this.rootPart, trigger: this.trigger, content: this.content, areaThumb: this.areaThumb }
  }

  private withinArgs(options: ChannelInputOptions) {
    return options.within ? [{ within: options.within }] : []
  }

  private swatchArgs(options: SwatchOptions) {
    if (options.value != null) return [{ value: options.value }]
    return options.index ? [{ index: options.index }] : []
  }

  /** Where a fraction of the track is, in px from its top-left */
  private async trackPoint({ channel, at }: ChannelSliderPointOptions): Promise<Point> {
    const target = this.channelSliderTrack(channel)
    await this.waitFor(target)
    const [track, box] = await Promise.all([this.first(target), this.driver.box(target)])
    if (!box) throw new Error(`channelSliderTrack(${channel}) has no box`)
    if (track?.attrs["data-orientation"] === "vertical") return { x: box.width / 2, y: box.height * (1 - at) }
    return { x: box.width * at, y: box.height / 2 }
  }

  private async areaPoint({ x, y }: Point): Promise<Point> {
    await this.waitFor(this.area)
    const box = await this.driver.box(this.area)
    if (!box) throw new Error("area has no box")
    return { x: box.width * x, y: box.height * y }
  }

  private async thumbAttr(channel: ColorChannel, name: string) {
    return (await this.first(this.channelSliderThumb(channel)))?.attrs[name]
  }

  // Actions

  clickTrigger(options: ClickOptions = {}) {
    return this.act({
      name: "clickTrigger",
      options,
      run: (interactionType) =>
        this.press({ target: this.trigger, interactionType, delay: options.delay, force: options.force }),
    })
  }

  clickLabel() {
    return this.act({
      name: "clickLabel",
      run: (interactionType) => this.press({ target: this.label, interactionType }),
    })
  }

  /** Switches to the next color format */
  clickFormatTrigger() {
    return this.act({
      name: "clickFormatTrigger",
      run: (interactionType) => this.press({ target: this.formatTrigger, interactionType }),
    })
  }

  clickEyeDropperTrigger() {
    return this.act({
      name: "clickEyeDropperTrigger",
      run: (interactionType) => this.press({ target: this.eyeDropperTrigger, interactionType }),
    })
  }

  /** Clicks the area at `x` and `y`, fractions of its size from its top-left */
  clickArea(point: Point) {
    return this.act({
      name: "clickArea",
      args: [point],
      run: async (interactionType) => {
        const position = await this.areaPoint(point)
        await this.driver.click(this.area, { interactionType, position })
      },
    })
  }

  /**
   * Presses the area at `x` and `y`, fractions of its size from its top-left, and leaves the pointer down, until
   * `releasePointer`
   */
  pressAreaAt(point: Point) {
    return this.act({
      name: "pressAreaAt",
      args: [point],
      run: async () => {
        await this.driver.movePointerTo(this.area, { position: await this.areaPoint(point) })
        await this.driver.pressPointer()
      },
    })
  }

  /** Moves the pointer, pressed or not, over the area. Below 0 or above 1 is past its edges */
  moveAreaPointerTo(point: Point) {
    return this.act({
      name: "moveAreaPointerTo",
      args: [point],
      run: async () => {
        await this.driver.movePointerTo(this.area, { position: await this.areaPoint(point) })
      },
    })
  }

  /** Presses the track at a fraction of it and leaves the pointer down, until `releasePointer` */
  pressChannelSliderAt(options: ChannelSliderPointOptions) {
    return this.act({
      name: "pressChannelSliderAt",
      args: [options],
      run: async () => {
        const position = await this.trackPoint(options)
        await this.driver.movePointerTo(this.channelSliderTrack(options.channel), { position })
        await this.driver.pressPointer()
      },
    })
  }

  /** Moves the pointer, pressed or not, along the track. Below 0 or above 1 is past its ends */
  moveChannelSliderPointerTo(options: ChannelSliderPointOptions) {
    return this.act({
      name: "moveChannelSliderPointerTo",
      args: [options],
      run: async () => {
        const position = await this.trackPoint(options)
        await this.driver.movePointerTo(this.channelSliderTrack(options.channel), { position })
      },
    })
  }

  clickSwatchTrigger(options: SwatchOptions & ClickOptions = {}) {
    return this.act({
      name: "clickSwatchTrigger",
      args: this.swatchArgs(options),
      options,
      run: (interactionType) =>
        this.press({ target: this.swatchTrigger(options), interactionType, force: options.force }),
    })
  }

  /** Replaces a channel input's text without committing it; Enter or blur commits */
  fillChannelInput(channel: ColorChannel, value: string, options: ChannelInputOptions = {}) {
    return this.act({
      name: "fillChannelInput",
      args: [channel, value, ...this.withinArgs(options)],
      run: async () => {
        const target = this.channelInput(channel, options)
        await this.waitFor(target)
        await this.driver.fill(target, value)
      },
    })
  }

  focusChannelInput(channel: ColorChannel, options: ChannelInputOptions = {}) {
    return this.act({
      name: "focusChannelInput",
      args: [channel, ...this.withinArgs(options)],
      run: async () => {
        const target = this.channelInput(channel, options)
        await this.waitFor(target)
        await this.driver.focus(target)
      },
    })
  }

  focusAreaThumb() {
    return this.act({
      name: "focusAreaThumb",
      run: async () => {
        await this.waitFor(this.areaThumb)
        await this.driver.focus(this.areaThumb)
      },
    })
  }

  /** Drags the area thumb to `point`, in px from the area's top-left; points outside the area clamp to its edge */
  dragAreaThumb(point: Point) {
    return this.act({
      name: "dragAreaThumb",
      args: [point],
      run: async () => {
        await this.waitFor(this.areaThumb)
        const [thumb, area] = await Promise.all([this.driver.box(this.areaThumb), this.driver.box(this.area)])
        if (!thumb || !area) throw new Error("area has no box")
        const from = { x: thumb.width / 2, y: thumb.height / 2 }
        const to = { x: area.x + point.x - thumb.x, y: area.y + point.y - thumb.y }
        await this.driver.drag(this.areaThumb, { from, to, steps: 10 })
      },
    })
  }

  focusChannelSliderThumb(channel: ColorChannel) {
    return this.act({
      name: "focusChannelSliderThumb",
      args: [channel],
      run: async () => {
        const target = this.channelSliderThumb(channel)
        await this.waitFor(target)
        await this.driver.focus(target)
      },
    })
  }

  clickChannelSliderLabel(channel: ColorChannel) {
    return this.act({
      name: "clickChannelSliderLabel",
      args: [channel],
      run: (interactionType) => this.press({ target: this.channelSliderLabel(channel), interactionType }),
    })
  }

  /** Clicks the track `at` a fraction of it */
  clickChannelSliderTrack(options: ChannelSliderPointOptions) {
    return this.act({
      name: "clickChannelSliderTrack",
      args: [options],
      run: async (interactionType) => {
        const position = await this.trackPoint(options)
        await this.driver.click(this.channelSliderTrack(options.channel), { interactionType, position })
      },
    })
  }

  /** Drags the slider thumb to `at` a fraction of the track */
  dragChannelSliderThumb(options: ChannelSliderPointOptions) {
    const { channel } = options
    return this.act({
      name: "dragChannelSliderThumb",
      args: [options],
      run: async () => {
        const target = this.channelSliderThumb(channel)
        await this.waitFor(target)
        const [thumb, track, point] = await Promise.all([
          this.driver.box(target),
          this.driver.box(this.channelSliderTrack(channel)),
          this.trackPoint(options),
        ])
        if (!thumb || !track) throw new Error(`channelSlider(${channel}) has no box`)
        const from = { x: thumb.width / 2, y: thumb.height / 2 }
        const to = { x: track.x + point.x - thumb.x, y: track.y + point.y - thumb.y }
        await this.driver.drag(target, { from, to, steps: 10 })
      },
    })
  }

  // Grabbers

  async grabAreaBox(): Promise<Box | null> {
    return this.driver.box(this.area)
  }

  /** Where the slider thumb's center sits, as a fraction of the track from its left, or from its bottom when vertical */
  async grabChannelSliderThumbPosition(channel: ColorChannel) {
    const [thumb, track, el] = await Promise.all([
      this.driver.box(this.channelSliderThumb(channel)),
      this.driver.box(this.channelSliderTrack(channel)),
      this.first(this.channelSliderTrack(channel)),
    ])
    if (!thumb || !track) return null
    if (el?.attrs["data-orientation"] === "vertical") {
      return 1 - (thumb.y + thumb.height / 2 - track.y) / track.height
    }
    return (thumb.x + thumb.width / 2 - track.x) / track.width
  }

  // Assertions

  seeContent() {
    return this.see({
      name: "seeContent",
      check: async () => ({ pass: !!(await this.first(this.content))?.visible, actual: "content is hidden" }),
    })
  }

  dontSeeContent() {
    return this.see({
      name: "dontSeeContent",
      check: async () => ({ pass: !(await this.first(this.content))?.visible, actual: "content is visible" }),
    })
  }

  seeTriggerIsFocused() {
    return this.see({
      name: "seeTriggerIsFocused",
      check: async () => ({ pass: !!(await this.first(this.trigger))?.focused, actual: "trigger is not focused" }),
    })
  }

  seeTriggerIsDisabled() {
    return this.see({
      name: "seeTriggerIsDisabled",
      check: async () => ({ pass: !!(await this.first(this.trigger))?.disabled, actual: "trigger is enabled" }),
    })
  }

  seeAreaThumbIsFocused() {
    return this.see({
      name: "seeAreaThumbIsFocused",
      check: async () => ({ pass: !!(await this.first(this.areaThumb))?.focused, actual: "area thumb is not focused" }),
    })
  }

  /** The area thumb's center sits at `x` and `y`, fractions of the area from its top-left */
  seeAreaThumbAt(options: AreaThumbAtOptions) {
    const { x, y, within = 0.02 } = options
    return this.see({
      name: "seeAreaThumbAt",
      args: [options],
      check: async () => {
        const [thumb, area] = await Promise.all([this.driver.box(this.areaThumb), this.driver.box(this.area)])
        if (!thumb || !area) return { pass: false, actual: "area has no box" }
        const actualX = (thumb.x + thumb.width / 2 - area.x) / area.width
        const actualY = (thumb.y + thumb.height / 2 - area.y) / area.height
        const pass = Math.abs(actualX - x) <= within && Math.abs(actualY - y) <= within
        return { pass, actual: `area thumb is at ${actualX.toFixed(3)}, ${actualY.toFixed(3)}` }
      },
    })
  }

  seeAreaThumbIsInvalid() {
    return this.see({
      name: "seeAreaThumbIsInvalid",
      check: async () => ({
        pass: (await this.first(this.areaThumb))?.attrs["aria-invalid"] === "true",
        actual: "area thumb is valid",
      }),
    })
  }

  seeAreaThumbIsDisabled() {
    return this.see({
      name: "seeAreaThumbIsDisabled",
      check: async () => {
        const disabled = (await this.first(this.areaThumb))?.attrs["aria-disabled"]
        return { pass: disabled === "true", actual: `aria-disabled is ${disabled}` }
      },
    })
  }

  seeAreaThumbValueText(text: string) {
    return this.see({
      name: "seeAreaThumbValueText",
      args: [text],
      check: async () => {
        const actual = (await this.first(this.areaThumb))?.attrs["aria-valuetext"]
        return { pass: actual === text, actual: `aria-valuetext is ${JSON.stringify(actual)}` }
      },
    })
  }

  seeChannelInputIsFocused(channel: ColorChannel, options: ChannelInputOptions = {}) {
    return this.see({
      name: "seeChannelInputIsFocused",
      args: [channel, ...this.withinArgs(options)],
      check: async () => ({
        pass: !!(await this.first(this.channelInput(channel, options)))?.focused,
        actual: `${channel} input is not focused`,
      }),
    })
  }

  seeChannelSliderThumbIsInvalid(channel: ColorChannel) {
    return this.see({
      name: "seeChannelSliderThumbIsInvalid",
      args: [channel],
      check: async () => ({
        pass: (await this.thumbAttr(channel, "aria-invalid")) === "true",
        actual: `${channel} thumb is valid`,
      }),
    })
  }

  /** The value text part shows this color string */
  seeValueText(text: string) {
    return this.see({
      name: "seeValueText",
      args: [text],
      check: async () => {
        const actual = (await this.first(this.valueText))?.text
        return { pass: actual === text, actual: `value text is ${JSON.stringify(actual)}` }
      },
    })
  }

  seeChannelInputValue(channel: ColorChannel, value: string, options: ChannelInputOptions = {}) {
    return this.see({
      name: "seeChannelInputValue",
      args: [channel, value, ...this.withinArgs(options)],
      check: async () => {
        const actual = (await this.first(this.channelInput(channel, options)))?.value
        return { pass: actual === value, actual: `${channel} input value is ${JSON.stringify(actual)}` }
      },
    })
  }

  seeChannelInputIsDisabled(channel: ColorChannel, options: ChannelInputOptions = {}) {
    return this.see({
      name: "seeChannelInputIsDisabled",
      args: [channel, ...this.withinArgs(options)],
      check: async () => ({
        pass: !!(await this.first(this.channelInput(channel, options)))?.disabled,
        actual: `${channel} input is enabled`,
      }),
    })
  }

  seeChannelInputIsReadOnly(channel: ColorChannel, options: ChannelInputOptions = {}) {
    return this.see({
      name: "seeChannelInputIsReadOnly",
      args: [channel, ...this.withinArgs(options)],
      check: async () => {
        const el = await this.first(this.channelInput(channel, options))
        return { pass: el?.attrs.readonly != null, actual: `${channel} input is not read-only` }
      },
    })
  }

  /** The channel inputs other than hex, in order */
  seeChannelInputs(channels: ColorChannel[]) {
    return this.see({
      name: "seeChannelInputs",
      args: [channels],
      check: async () => {
        const actual = (await this.driver.snapshot(this.channelInputs)).map((el) => el.attrs["data-channel"])
        const pass = actual.length === channels.length && channels.every((channel, i) => actual[i] === channel)
        return { pass, actual: `channel inputs are ${JSON.stringify(actual)}` }
      },
    })
  }

  seeChannelSliderThumbIsFocused(channel: ColorChannel) {
    return this.see({
      name: "seeChannelSliderThumbIsFocused",
      args: [channel],
      check: async () => ({
        pass: !!(await this.first(this.channelSliderThumb(channel)))?.focused,
        actual: `${channel} thumb is not focused`,
      }),
    })
  }

  seeChannelSliderThumbFocusRing(channel: ColorChannel) {
    return this.see({
      name: "seeChannelSliderThumbFocusRing",
      args: [channel],
      check: async () => {
        const el = await this.first(this.channelSliderThumb(channel))
        return { pass: !!el?.focusVisible, actual: el?.focused ? "thumb has no focus ring" : "thumb is not focused" }
      },
    })
  }

  dontSeeChannelSliderThumbFocusRing(channel: ColorChannel) {
    return this.see({
      name: "dontSeeChannelSliderThumbFocusRing",
      args: [channel],
      check: async () => {
        const el = await this.first(this.channelSliderThumb(channel))
        return {
          pass: !!el?.focused && !el.focusVisible,
          actual: el?.focused ? "thumb has a focus ring" : "thumb is not focused",
        }
      },
    })
  }

  seeChannelSliderThumbIsDisabled(channel: ColorChannel) {
    return this.see({
      name: "seeChannelSliderThumbIsDisabled",
      args: [channel],
      check: async () => {
        const disabled = await this.thumbAttr(channel, "aria-disabled")
        return { pass: disabled === "true", actual: `aria-disabled is ${disabled}` }
      },
    })
  }

  /** The thumb's `aria-valuenow` */
  seeChannelSliderValue(channel: ColorChannel, value: string) {
    return this.see({
      name: "seeChannelSliderValue",
      args: [channel, value],
      check: async () => {
        const actual = await this.thumbAttr(channel, "aria-valuenow")
        return { pass: actual === value, actual: `${channel} value is ${actual}` }
      },
    })
  }

  /** The thumb's `aria-valuetext` */
  seeChannelSliderThumbValueText(channel: ColorChannel, text: string) {
    return this.see({
      name: "seeChannelSliderThumbValueText",
      args: [channel, text],
      check: async () => {
        const actual = await this.thumbAttr(channel, "aria-valuetext")
        return { pass: actual === text, actual: `aria-valuetext is ${JSON.stringify(actual)}` }
      },
    })
  }

  /** The slider's value text part, like `210°` */
  seeChannelSliderValueText(channel: ColorChannel, text: string) {
    return this.see({
      name: "seeChannelSliderValueText",
      args: [channel, text],
      check: async () => {
        const actual = (await this.first(this.channelSliderValueText(channel)))?.text
        return { pass: actual === text, actual: `${channel} value text is ${JSON.stringify(actual)}` }
      },
    })
  }

  /** The slider thumb's center sits `at` a fraction of the track, give or take `within` */
  seeChannelSliderThumbAt(options: ChannelSliderThumbAtOptions) {
    const { channel, at, within = 0.05 } = options
    return this.see({
      name: "seeChannelSliderThumbAt",
      args: [options],
      check: async () => {
        const actual = await this.grabChannelSliderThumbPosition(channel)
        return { pass: actual != null && Math.abs(actual - at) <= within, actual: `${channel} thumb is at ${actual}` }
      },
    })
  }

  seeSwatchTriggerIsChecked(options: SwatchOptions = {}) {
    return this.see({
      name: "seeSwatchTriggerIsChecked",
      args: this.swatchArgs(options),
      check: async () => {
        const el = await this.first(this.swatchTrigger(options))
        const pass = el?.attrs["data-state"] === "checked" && el.attrs["aria-pressed"] === "true"
        return { pass, actual: el ? "swatch is not checked" : "no such swatch" }
      },
    })
  }

  dontSeeSwatchTriggerIsChecked(options: SwatchOptions = {}) {
    return this.see({
      name: "dontSeeSwatchTriggerIsChecked",
      args: this.swatchArgs(options),
      check: async () => {
        const el = await this.first(this.swatchTrigger(options))
        const pass = el?.attrs["data-state"] === "unchecked" && el.attrs["aria-pressed"] === "false"
        return { pass, actual: el ? "swatch is checked" : "no such swatch" }
      },
    })
  }

  seeNumberOfSwatchTriggers(count: number) {
    return this.see({
      name: "seeNumberOfSwatchTriggers",
      args: [count],
      check: async () => {
        const actual = (await this.driver.snapshot(this.swatchTriggers)).length
        return { pass: actual === count, actual: `${actual} swatch triggers` }
      },
    })
  }

  /** The root, and the hex input in the control, are marked invalid */
  seeIsInvalid() {
    return this.see({
      name: "seeIsInvalid",
      check: async () => {
        const [rootEl, input] = await Promise.all([
          this.first(this.rootPart),
          this.first(this.channelInput("hex", { within: "control" })),
        ])
        const pass = rootEl?.attrs["data-invalid"] != null && input?.attrs["aria-invalid"] === "true"
        return { pass, actual: "color picker is valid" }
      },
    })
  }

  dontSeeIsInvalid() {
    return this.see({
      name: "dontSeeIsInvalid",
      check: async () => {
        const [rootEl, input] = await Promise.all([
          this.first(this.rootPart),
          this.first(this.channelInput("hex", { within: "control" })),
        ])
        const pass = !!rootEl && rootEl.attrs["data-invalid"] == null && input?.attrs["aria-invalid"] == null
        return { pass, actual: "color picker is invalid" }
      },
    })
  }

  seeEyeDropperTrigger() {
    return this.see({
      name: "seeEyeDropperTrigger",
      check: async () => ({
        pass: !!(await this.first(this.eyeDropperTrigger))?.visible,
        actual: "eye dropper trigger is hidden",
      }),
    })
  }

  /** The browser has no EyeDropper, so the trigger is disabled and marked unsupported */
  seeEyeDropperIsUnsupported() {
    return this.see({
      name: "seeEyeDropperIsUnsupported",
      check: async () => {
        const el = await this.first(this.eyeDropperTrigger)
        return { pass: !!el?.disabled && el.attrs["data-unsupported"] != null, actual: "eye dropper is supported" }
      },
    })
  }

  dontSeeEyeDropperIsUnsupported() {
    return this.see({
      name: "dontSeeEyeDropperIsUnsupported",
      check: async () => {
        const el = await this.first(this.eyeDropperTrigger)
        return {
          pass: !!el && !el.disabled && el.attrs["data-unsupported"] == null,
          actual: "eye dropper is unsupported",
        }
      },
    })
  }
}
