import { Model, partSelector } from "../model"
import type { ClickOptions } from "../types"

const root = partSelector("date-input", "root")
const segmentGroup = partSelector("date-input", "segment-group")
const segment = partSelector("date-input", "segment")

export interface SegmentGroupOptions {
  /** Which date of a range: 0 for the start, 1 for the end. @default 0 */
  index?: number | undefined
}

/** Drives a date input. Segments are found by their type, like `month` or `dayPeriod` */
export class DateInputModel extends Model {
  static readonly anchor = root
  readonly component = "DateInput"

  get rootPart() {
    return this.find({ from: this.root(), name: "root", css: root, self: true })
  }

  get label() {
    return this.find({ from: this.rootPart, name: "label", css: partSelector("date-input", "label") })
  }

  get control() {
    return this.find({ from: this.rootPart, name: "control", css: partSelector("date-input", "control") })
  }

  segmentGroup(options: SegmentGroupOptions = {}) {
    const index = options.index ?? 0
    // A range's end group follows its start group inside the control
    const css = index === 0 ? segmentGroup : `${segmentGroup} ~ ${segmentGroup}`
    return this.find({ from: this.control, name: `segmentGroup(${index})`, css })
  }

  segment(type: string, options: SegmentGroupOptions = {}) {
    const index = options.index ?? 0
    const name = index === 0 ? `segment(${type})` : `segment(${type}, ${index})`
    return this.find({ from: this.segmentGroup(options), name, css: `${segment}[data-type="${type}"]` })
  }

  get segments() {
    return this.find({ from: this.control, name: "segments", css: `${segment}[role="spinbutton"]` })
  }

  protected parts() {
    return { root: this.rootPart, label: this.label, control: this.control, segments: this.segments }
  }

  // Actions

  clickSegment(type: string, options: ClickOptions & SegmentGroupOptions = {}) {
    return this.act({
      name: "clickSegment",
      args: [type],
      options,
      run: async (interactionType) => {
        const target = this.segment(type, options)
        await this.waitFor(target)
        await this.driver.click(target, { interactionType, delay: options.delay, force: options.force })
      },
    })
  }

  focusSegment(type: string, options: SegmentGroupOptions = {}) {
    return this.act({
      name: "focusSegment",
      args: [type],
      run: async () => {
        await this.waitFor(this.segment(type, options))
        await this.driver.focus(this.segment(type, options))
      },
    })
  }

  // Grabbers

  async grabSegmentText(type: string, options: SegmentGroupOptions = {}): Promise<string | null> {
    return (await this.first(this.segment(type, options)))?.text ?? null
  }

  // Assertions

  seeSegment(type: string, options: SegmentGroupOptions = {}) {
    return this.see({
      name: "seeSegment",
      args: [type],
      check: async () => ({
        pass: !!(await this.first(this.segment(type, options)))?.visible,
        actual: "segment is not visible",
      }),
    })
  }

  dontSeeSegment(type: string, options: SegmentGroupOptions = {}) {
    return this.see({
      name: "dontSeeSegment",
      args: [type],
      check: async () => ({
        pass: !(await this.first(this.segment(type, options)))?.visible,
        actual: "segment is visible",
      }),
    })
  }

  seeSegmentText(type: string, text: string, options: SegmentGroupOptions = {}) {
    return this.see({
      name: "seeSegmentText",
      args: [type, text],
      check: async () => {
        const actual = await this.grabSegmentText(type, options)
        return { pass: actual === text, actual: `segment text is ${JSON.stringify(actual)}` }
      },
    })
  }

  seeSegmentIsFocused(type: string, options: SegmentGroupOptions = {}) {
    return this.see({
      name: "seeSegmentIsFocused",
      args: [type],
      check: async () => {
        const segments = await this.driver.snapshot(this.segments)
        const focused = segments.find((el) => el.focused)
        const el = await this.first(this.segment(type, options))
        return { pass: !!el?.focused, actual: `focused segment is ${JSON.stringify(focused?.attrs["data-type"])}` }
      },
    })
  }

  dontSeeSegmentIsFocused(type: string, options: SegmentGroupOptions = {}) {
    return this.see({
      name: "dontSeeSegmentIsFocused",
      args: [type],
      check: async () => {
        const el = await this.first(this.segment(type, options))
        return { pass: !!el && !el.focused, actual: el ? "segment is focused" : "segment is not rendered" }
      },
    })
  }

  /** The segment shows its placeholder: it has no value yet */
  seeSegmentIsPlaceholder(type: string, options: SegmentGroupOptions = {}) {
    return this.see({
      name: "seeSegmentIsPlaceholder",
      args: [type],
      check: async () => {
        const el = await this.first(this.segment(type, options))
        return {
          pass: el?.attrs["data-placeholder-shown"] != null,
          actual: el ? `segment shows ${JSON.stringify(el.text)}` : "segment is not rendered",
        }
      },
    })
  }

  dontSeeSegmentIsPlaceholder(type: string, options: SegmentGroupOptions = {}) {
    return this.see({
      name: "dontSeeSegmentIsPlaceholder",
      args: [type],
      check: async () => {
        const el = await this.first(this.segment(type, options))
        return {
          pass: !!el && el.attrs["data-placeholder-shown"] == null,
          actual: el ? "segment shows its placeholder" : "segment is not rendered",
        }
      },
    })
  }

  /** Focus is inside the control, which is marked `data-focus` */
  seeControlIsFocused() {
    return this.see({
      name: "seeControlIsFocused",
      check: async () => {
        const el = await this.first(this.control)
        return { pass: el?.attrs["data-focus"] != null, actual: "control has no data-focus" }
      },
    })
  }

  dontSeeControlIsFocused() {
    return this.see({
      name: "dontSeeControlIsFocused",
      check: async () => {
        const el = await this.first(this.control)
        return { pass: !!el && el.attrs["data-focus"] == null, actual: "control has data-focus" }
      },
    })
  }

  seeSegmentGroupIsFocused(options: SegmentGroupOptions = {}) {
    return this.see({
      name: "seeSegmentGroupIsFocused",
      args: options.index ? [options.index] : [],
      check: async () => {
        const el = await this.first(this.segmentGroup(options))
        return { pass: el?.attrs["data-focus"] != null, actual: "segment group has no data-focus" }
      },
    })
  }

  dontSeeSegmentGroupIsFocused(options: SegmentGroupOptions = {}) {
    return this.see({
      name: "dontSeeSegmentGroupIsFocused",
      args: options.index ? [options.index] : [],
      check: async () => {
        const el = await this.first(this.segmentGroup(options))
        return { pass: !!el && el.attrs["data-focus"] == null, actual: "segment group has data-focus" }
      },
    })
  }
}
