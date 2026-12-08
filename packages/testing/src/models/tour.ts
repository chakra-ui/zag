import { Model, partSelector } from "../model"
import { formatTextMatch } from "../text"
import type { ClickOptions, TextMatch, TextMatchOptions } from "../types"

const content = partSelector("tour", "content")
const title = partSelector("tour", "title")
const actionTrigger = partSelector("tour", "action-trigger")

/**
 * Drives a tour through its step content. The root is the content part; it may be absent while the tour is closed. The
 * spotlight and the highlighted target live elsewhere in the page
 */
export class TourModel extends Model {
  static readonly anchor = content
  readonly component = "Tour"

  get content() {
    return this.find({ from: this.root(), name: "content", css: content, self: true })
  }

  get positioner() {
    return this.closest({ from: this.content, name: "positioner", css: partSelector("tour", "positioner") })
  }

  get title() {
    return this.find({ from: this.content, name: "title", css: title })
  }

  get description() {
    return this.find({ from: this.content, name: "description", css: partSelector("tour", "description") })
  }

  get progressText() {
    return this.find({ from: this.content, name: "progressText", css: partSelector("tour", "progress-text") })
  }

  get closeTrigger() {
    return this.find({ from: this.content, name: "closeTrigger", css: partSelector("tour", "close-trigger") })
  }

  /** An action trigger (Next, Previous, Skip…) by its text: see `TextMatch` */
  actionTrigger(label: TextMatch, options: TextMatchOptions = {}) {
    const name = `actionTrigger(${formatTextMatch(label)})`
    return this.find({ from: this.content, name, css: actionTrigger, text: label, ...options })
  }

  protected parts() {
    return { content: this.content, title: this.title, closeTrigger: this.closeTrigger }
  }

  // Actions

  clickActionTrigger(label: TextMatch, options: ClickOptions & TextMatchOptions = {}) {
    return this.act({
      name: "clickActionTrigger",
      args: [label],
      options,
      run: (interactionType) =>
        this.press({
          target: this.actionTrigger(label, options),
          interactionType,
          delay: options.delay,
          force: options.force,
        }),
    })
  }

  focusActionTrigger(label: TextMatch, options: TextMatchOptions = {}) {
    return this.act({
      name: "focusActionTrigger",
      args: [label],
      run: async () => {
        await this.waitFor(this.actionTrigger(label, options))
        await this.driver.focus(this.actionTrigger(label, options))
      },
    })
  }

  clickCloseTrigger(options: ClickOptions = {}) {
    return this.act({
      name: "clickCloseTrigger",
      options,
      run: (interactionType) =>
        this.press({ target: this.closeTrigger, interactionType, delay: options.delay, force: options.force }),
    })
  }

  // Grabbers

  async grabIsOpen() {
    return !!(await this.first(this.content))?.visible
  }

  /** The open step's id, from the content's `data-step` */
  async grabStep(): Promise<string | null> {
    const el = await this.first(this.content)
    return el?.visible ? (el.attrs["data-step"] ?? null) : null
  }

  // Assertions

  seeContent() {
    return this.see({
      name: "seeContent",
      check: async () => ({ pass: await this.grabIsOpen(), actual: "content is closed" }),
    })
  }

  dontSeeContent() {
    return this.see({
      name: "dontSeeContent",
      check: async () => ({ pass: !(await this.grabIsOpen()), actual: "content is open" }),
    })
  }

  /** The content shows the step with this id */
  seeStep(id: string) {
    return this.see({
      name: "seeStep",
      args: [id],
      check: async () => {
        const actual = await this.grabStep()
        return { pass: actual === id, actual: `step is ${JSON.stringify(actual)}` }
      },
    })
  }

  dontSeeStep(id: string) {
    return this.see({
      name: "dontSeeStep",
      args: [id],
      check: async () => ({ pass: (await this.grabStep()) !== id, actual: `step is ${JSON.stringify(id)}` }),
    })
  }

  /** The step's title matches: see `TextMatch` */
  seeTitle(text: TextMatch, options: TextMatchOptions = {}) {
    return this.see({
      name: "seeTitle",
      args: [text],
      check: async () => {
        const el = await this.first(this.find({ from: this.content, name: "title", css: title, text, ...options }))
        return { pass: !!el?.visible, actual: `title is ${JSON.stringify((await this.first(this.title))?.text)}` }
      },
    })
  }

  dontSeeTitle(text: TextMatch, options: TextMatchOptions = {}) {
    return this.see({
      name: "dontSeeTitle",
      args: [text],
      check: async () => {
        const el = await this.first(this.find({ from: this.content, name: "title", css: title, text, ...options }))
        return { pass: !el?.visible, actual: "title is visible" }
      },
    })
  }
}
