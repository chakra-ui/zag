import { Model, partSelector } from "../model"
import { formatTextMatch } from "../text"
import type { ClickOptions, TextMatch, TextMatchOptions } from "../types"

const root = partSelector("clipboard", "root")
const indicator = partSelector("clipboard", "indicator")

/** Drives a clipboard through its trigger and input. Indicators are found by their text: see `TextMatch` */
export class ClipboardModel extends Model {
  static readonly anchor = root
  readonly component = "Clipboard"

  get rootPart() {
    return this.find({ from: this.root(), name: "root", css: root, self: true })
  }

  get label() {
    return this.find({ from: this.rootPart, name: "label", css: partSelector("clipboard", "label") })
  }

  get input() {
    return this.find({ from: this.rootPart, name: "input", css: partSelector("clipboard", "input") })
  }

  get trigger() {
    return this.find({ from: this.rootPart, name: "trigger", css: partSelector("clipboard", "trigger") })
  }

  get indicators() {
    return this.find({ from: this.rootPart, name: "indicators", css: indicator })
  }

  indicator(text: TextMatch, options: TextMatchOptions = {}) {
    return this.find({
      from: this.rootPart,
      name: `indicator(${formatTextMatch(text)})`,
      css: indicator,
      text,
      ...options,
    })
  }

  protected parts() {
    return { root: this.rootPart, input: this.input, trigger: this.trigger, indicators: this.indicators }
  }

  // Actions

  /** Copies: a pointer on the trigger, or Enter on the focused trigger */
  clickTrigger(options: ClickOptions = {}) {
    return this.act({
      name: "clickTrigger",
      options,
      run: (interactionType) =>
        this.press({ target: this.trigger, interactionType, delay: options.delay, force: options.force }),
    })
  }

  focusTrigger() {
    return this.act({
      name: "focusTrigger",
      run: async () => {
        await this.waitFor(this.trigger)
        await this.driver.focus(this.trigger)
      },
    })
  }

  /** Clicks the label with a pointer, which focuses the input */
  clickLabel(options: ClickOptions = {}) {
    return this.act({
      name: "clickLabel",
      options,
      run: async (interactionType) => {
        await this.waitFor(this.label)
        await this.driver.click(this.label, {
          interactionType: interactionType === "keyboard" ? "mouse" : interactionType,
          force: options.force,
        })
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

  // Grabbers

  async grabIsCopied() {
    return (await this.first(this.rootPart))?.attrs["data-copied"] != null
  }

  async grabValue(): Promise<string | null> {
    return (await this.first(this.input))?.value ?? null
  }

  // Assertions

  /** The root and the trigger are marked copied */
  seeIsCopied() {
    return this.see({
      name: "seeIsCopied",
      check: async () => {
        const [el, trigger] = await Promise.all([this.first(this.rootPart), this.first(this.trigger)])
        return {
          pass: el?.attrs["data-copied"] != null && trigger?.attrs["data-copied"] != null,
          actual: "clipboard is not copied",
        }
      },
    })
  }

  dontSeeIsCopied() {
    return this.see({
      name: "dontSeeIsCopied",
      check: async () => {
        const [el, trigger] = await Promise.all([this.first(this.rootPart), this.first(this.trigger)])
        return {
          pass: !!el && el.attrs["data-copied"] == null && trigger?.attrs["data-copied"] == null,
          actual: el ? "clipboard is copied" : "clipboard is not rendered",
        }
      },
    })
  }

  /** The indicator with this text shows */
  seeIndicator(text: TextMatch, options: TextMatchOptions = {}) {
    return this.see({
      name: "seeIndicator",
      args: [text],
      check: async () => {
        const el = await this.first(this.indicator(text, options))
        return { pass: !!el?.visible, actual: el ? "indicator is hidden" : "indicator is not rendered" }
      },
    })
  }

  dontSeeIndicator(text: TextMatch, options: TextMatchOptions = {}) {
    return this.see({
      name: "dontSeeIndicator",
      args: [text],
      check: async () => ({
        pass: !(await this.first(this.indicator(text, options)))?.visible,
        actual: "indicator is visible",
      }),
    })
  }

  seeInputValue(value: string) {
    return this.see({
      name: "seeInputValue",
      args: [value],
      check: async () => {
        const actual = await this.grabValue()
        return { pass: actual === value, actual: `value is ${JSON.stringify(actual)}` }
      },
    })
  }

  seeInputSelection({ start, end }: { start: number; end: number }) {
    return this.see({
      name: "seeInputSelection",
      args: [{ start, end }],
      check: async () => {
        const selection = (await this.first(this.input))?.selection
        return {
          pass: selection?.start === start && selection.end === end,
          actual: `selection is ${JSON.stringify(selection)}`,
        }
      },
    })
  }

  seeInputIsFocused() {
    return this.see({
      name: "seeInputIsFocused",
      check: async () => ({ pass: !!(await this.first(this.input))?.focused, actual: "input is not focused" }),
    })
  }

  /** What a screen reader calls the trigger, which changes once copied */
  seeTriggerLabel(label: string) {
    return this.see({
      name: "seeTriggerLabel",
      args: [label],
      check: async () => {
        const actual = (await this.first(this.trigger))?.name
        return { pass: actual === label, actual: `label is ${JSON.stringify(actual)}` }
      },
    })
  }

  seeTriggerIsFocused() {
    return this.see({
      name: "seeTriggerIsFocused",
      check: async () => ({ pass: !!(await this.first(this.trigger))?.focused, actual: "trigger is not focused" }),
    })
  }
}
