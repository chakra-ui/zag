import { Model, partSelector } from "../model"
import { formatTextMatch } from "../text"
import type { ClickOptions, ElementSnapshot, Target, TextMatch, TextMatchOptions } from "../types"

const root = partSelector("steps", "root")
const trigger = partSelector("steps", "trigger")
const content = partSelector("steps", "content")

/** Drives steps. Steps are found by their trigger's label: see `TextMatch` */
export class StepsModel extends Model {
  static readonly anchor = root
  readonly component = "Steps"

  get rootPart() {
    return this.find({ from: this.root(), name: "root", css: root, self: true })
  }

  get triggers() {
    return this.find({ from: this.rootPart, name: "triggers", css: trigger })
  }

  trigger(label: TextMatch, options: TextMatchOptions = {}) {
    return this.find({
      from: this.rootPart,
      name: `trigger(${formatTextMatch(label)})`,
      css: trigger,
      text: label,
      ...options,
    })
  }

  /** The step's content, which its trigger controls */
  content(label: TextMatch, options: TextMatchOptions = {}) {
    return this.controlled({
      from: this.trigger(label, options),
      name: `content(${formatTextMatch(label)})`,
      css: content,
    })
  }

  /** The content shown once every step is done */
  get completedContent() {
    return this.find({ from: this.rootPart, name: "completedContent", css: `${content}[data-type="complete"]` })
  }

  get nextTrigger() {
    return this.find({ from: this.rootPart, name: "nextTrigger", css: partSelector("steps", "next-trigger") })
  }

  get previousTrigger() {
    return this.find({ from: this.rootPart, name: "previousTrigger", css: partSelector("steps", "previous-trigger") })
  }

  get skipTrigger() {
    return this.find({ from: this.rootPart, name: "skipTrigger", css: partSelector("steps", "skip-trigger") })
  }

  protected parts() {
    return {
      root: this.rootPart,
      triggers: this.triggers,
      nextTrigger: this.nextTrigger,
      previousTrigger: this.previousTrigger,
      completedContent: this.completedContent,
    }
  }

  // Actions

  /** Jumps to a step with a pointer, or Enter on the focused trigger */
  clickTrigger(label: TextMatch, options: ClickOptions & TextMatchOptions = {}) {
    return this.act({
      name: "clickTrigger",
      args: [label],
      options,
      run: (interactionType) =>
        this.press({
          target: this.trigger(label, options),
          interactionType,
          delay: options.delay,
          force: options.force,
        }),
    })
  }

  focusTrigger(label: TextMatch, options: TextMatchOptions = {}) {
    return this.act({
      name: "focusTrigger",
      args: [label],
      run: async () => {
        await this.waitFor(this.trigger(label, options))
        await this.driver.focus(this.trigger(label, options))
      },
    })
  }

  clickNextTrigger(options: ClickOptions = {}) {
    return this.act({
      name: "clickNextTrigger",
      options,
      run: (interactionType) =>
        this.press({ target: this.nextTrigger, interactionType, delay: options.delay, force: options.force }),
    })
  }

  clickPreviousTrigger(options: ClickOptions = {}) {
    return this.act({
      name: "clickPreviousTrigger",
      options,
      run: (interactionType) =>
        this.press({ target: this.previousTrigger, interactionType, delay: options.delay, force: options.force }),
    })
  }

  clickSkipTrigger(options: ClickOptions = {}) {
    return this.act({
      name: "clickSkipTrigger",
      options,
      run: (interactionType) =>
        this.press({ target: this.skipTrigger, interactionType, delay: options.delay, force: options.force }),
    })
  }

  // Grabbers

  /** The current step's trigger text, or `null` when none is current */
  async grabCurrentStep(): Promise<string | null> {
    const triggers = await this.driver.snapshot(this.triggers)
    return triggers.find((el) => el.attrs["data-current"] != null)?.text ?? null
  }

  // Assertions

  /** The step's trigger has `data-current` and `aria-current="step"` */
  seeStepIsCurrent(label: TextMatch, options: TextMatchOptions = {}) {
    return this.see({
      name: "seeStepIsCurrent",
      args: [label],
      check: async () => {
        const el = await this.first(this.trigger(label, options))
        const pass = el?.attrs["data-current"] != null && el.attrs["aria-current"] === "step"
        return { pass, actual: `current step is ${JSON.stringify(await this.grabCurrentStep())}` }
      },
    })
  }

  dontSeeStepIsCurrent(label: TextMatch, options: TextMatchOptions = {}) {
    return this.see({
      name: "dontSeeStepIsCurrent",
      args: [label],
      check: async () => {
        const el = await this.first(this.trigger(label, options))
        const pass = !!el && el.attrs["data-current"] == null && el.attrs["aria-current"] == null
        return { pass, actual: el ? "step is current" : "trigger is not rendered" }
      },
    })
  }

  /** The step's trigger has `data-complete` */
  seeStepIsComplete(label: TextMatch, options: TextMatchOptions = {}) {
    return this.seeTriggerAttr({ method: "seeStepIsComplete", label, options, attr: "data-complete", present: true })
  }

  dontSeeStepIsComplete(label: TextMatch, options: TextMatchOptions = {}) {
    return this.seeTriggerAttr({
      method: "dontSeeStepIsComplete",
      label,
      options,
      attr: "data-complete",
      present: false,
    })
  }

  /** The step's trigger has `data-incomplete` */
  seeStepIsIncomplete(label: TextMatch, options: TextMatchOptions = {}) {
    return this.seeTriggerAttr({
      method: "seeStepIsIncomplete",
      label,
      options,
      attr: "data-incomplete",
      present: true,
    })
  }

  dontSeeStepIsIncomplete(label: TextMatch, options: TextMatchOptions = {}) {
    return this.seeTriggerAttr({
      method: "dontSeeStepIsIncomplete",
      label,
      options,
      attr: "data-incomplete",
      present: false,
    })
  }

  /** The step's trigger has `data-skipped` */
  seeStepIsSkipped(label: TextMatch, options: TextMatchOptions = {}) {
    return this.seeTriggerAttr({ method: "seeStepIsSkipped", label, options, attr: "data-skipped", present: true })
  }

  dontSeeStepIsSkipped(label: TextMatch, options: TextMatchOptions = {}) {
    return this.seeTriggerAttr({ method: "dontSeeStepIsSkipped", label, options, attr: "data-skipped", present: false })
  }

  /** The step's trigger has `data-invalid` */
  seeStepIsInvalid(label: TextMatch, options: TextMatchOptions = {}) {
    return this.seeTriggerAttr({ method: "seeStepIsInvalid", label, options, attr: "data-invalid", present: true })
  }

  dontSeeStepIsInvalid(label: TextMatch, options: TextMatchOptions = {}) {
    return this.seeTriggerAttr({ method: "dontSeeStepIsInvalid", label, options, attr: "data-invalid", present: false })
  }

  seeTrigger(label: TextMatch, options: TextMatchOptions = {}) {
    return this.seeVisible({ method: "seeTrigger", args: [label], target: this.trigger(label, options), visible: true })
  }

  dontSeeTrigger(label: TextMatch, options: TextMatchOptions = {}) {
    return this.seeVisible({
      method: "dontSeeTrigger",
      args: [label],
      target: this.trigger(label, options),
      visible: false,
    })
  }

  seeTriggerIsFocused(label: TextMatch, options: TextMatchOptions = {}) {
    return this.see({
      name: "seeTriggerIsFocused",
      args: [label],
      check: async () => {
        const el = await this.first(this.trigger(label, options))
        return { pass: !!el?.focused, actual: el ? "trigger is not focused" : "trigger is not rendered" }
      },
    })
  }

  dontSeeTriggerIsFocused(label: TextMatch, options: TextMatchOptions = {}) {
    return this.see({
      name: "dontSeeTriggerIsFocused",
      args: [label],
      check: async () => ({
        pass: !(await this.first(this.trigger(label, options)))?.focused,
        actual: "trigger is focused",
      }),
    })
  }

  seeTriggerIsDisabled(label: TextMatch, options: TextMatchOptions = {}) {
    return this.seeDisabled({
      method: "seeTriggerIsDisabled",
      args: [label],
      target: this.trigger(label, options),
      disabled: true,
    })
  }

  dontSeeTriggerIsDisabled(label: TextMatch, options: TextMatchOptions = {}) {
    return this.seeDisabled({
      method: "dontSeeTriggerIsDisabled",
      args: [label],
      target: this.trigger(label, options),
      disabled: false,
    })
  }

  seeNextTriggerIsDisabled() {
    return this.seeDisabled({ method: "seeNextTriggerIsDisabled", target: this.nextTrigger, disabled: true })
  }

  dontSeeNextTriggerIsDisabled() {
    return this.seeDisabled({ method: "dontSeeNextTriggerIsDisabled", target: this.nextTrigger, disabled: false })
  }

  seePreviousTriggerIsDisabled() {
    return this.seeDisabled({ method: "seePreviousTriggerIsDisabled", target: this.previousTrigger, disabled: true })
  }

  dontSeePreviousTriggerIsDisabled() {
    return this.seeDisabled({
      method: "dontSeePreviousTriggerIsDisabled",
      target: this.previousTrigger,
      disabled: false,
    })
  }

  seeSkipTrigger() {
    return this.seeVisible({ method: "seeSkipTrigger", target: this.skipTrigger, visible: true })
  }

  dontSeeSkipTrigger() {
    return this.seeVisible({ method: "dontSeeSkipTrigger", target: this.skipTrigger, visible: false })
  }

  seeContent(label: TextMatch, options: TextMatchOptions = {}) {
    return this.seeVisible({ method: "seeContent", args: [label], target: this.content(label, options), visible: true })
  }

  dontSeeContent(label: TextMatch, options: TextMatchOptions = {}) {
    return this.seeVisible({
      method: "dontSeeContent",
      args: [label],
      target: this.content(label, options),
      visible: false,
    })
  }

  seeCompletedContent() {
    return this.seeVisible({ method: "seeCompletedContent", target: this.completedContent, visible: true })
  }

  dontSeeCompletedContent() {
    return this.seeVisible({ method: "dontSeeCompletedContent", target: this.completedContent, visible: false })
  }

  /** The completed content contains this text */
  seeInCompletedContent(text: string) {
    return this.see({
      name: "seeInCompletedContent",
      args: [text],
      check: async () => {
        const el = await this.first(this.completedContent)
        return {
          pass: !!el?.text.includes(text),
          actual: `completed content text is ${JSON.stringify(el?.text ?? null)}`,
        }
      },
    })
  }

  /** Focus moves to the completed content when the last step finishes */
  seeCompletedContentIsFocused() {
    return this.see({
      name: "seeCompletedContentIsFocused",
      check: async () => {
        const el = await this.first(this.completedContent)
        return {
          pass: !!el?.focused,
          actual: el ? "completed content is not focused" : "completed content is not rendered",
        }
      },
    })
  }

  private seeTriggerAttr({ method, label, options, attr, present }: TriggerAttrCheck) {
    return this.see({
      name: method,
      args: [label],
      check: async () => {
        const el = await this.first(this.trigger(label, options))
        const has = el?.attrs[attr] != null
        return {
          pass: !!el && has === present,
          actual: el ? `${attr} is ${has ? "set" : "unset"}` : "trigger is not rendered",
        }
      },
    })
  }

  private seeVisible({ method, args = [], target, visible }: VisibleCheck) {
    return this.see({
      name: method,
      args,
      check: async () => {
        const el = await this.first(target)
        return { pass: !!el?.visible === visible, actual: describeVisibility(target, el) }
      },
    })
  }

  private seeDisabled({ method, args = [], target, disabled }: DisabledCheck) {
    return this.see({
      name: method,
      args,
      check: async () => {
        const el = await this.first(target)
        return {
          pass: !!el && el.disabled === disabled,
          actual: el ? `${target.name} is ${el.disabled ? "disabled" : "enabled"}` : `${target.name} is not rendered`,
        }
      },
    })
  }
}

interface TriggerAttrCheck {
  method: string
  label: TextMatch
  options: TextMatchOptions
  attr: string
  present: boolean
}

interface VisibleCheck {
  method: string
  args?: unknown[] | undefined
  target: Target
  visible: boolean
}

interface DisabledCheck {
  method: string
  args?: unknown[] | undefined
  target: Target
  disabled: boolean
}

function describeVisibility(target: Target, el: ElementSnapshot | undefined) {
  if (!el) return `${target.name} is not rendered`
  return `${target.name} is ${el.visible ? "visible" : "hidden"}`
}
