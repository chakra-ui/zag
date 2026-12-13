import { Model, partSelector } from "../model"
import type { ClickOptions } from "../types"

const preview = partSelector("editable", "preview")
const input = partSelector("editable", "input")

/**
 * Drives an editable through its preview and input. Editable has no root part, so the root is the element holding
 * both, like their shared parent
 */
export class EditableModel extends Model {
  static readonly anchor = `:has(> ${preview}):has(${input})`
  readonly component = "Editable"

  get preview() {
    return this.find({ from: this.root(), name: "preview", css: preview })
  }

  get input() {
    return this.find({ from: this.root(), name: "input", css: input })
  }

  protected parts() {
    return { preview: this.preview, input: this.input }
  }

  // Actions

  /** Replaces the input's text */
  fillInput(value: string) {
    return this.act({
      name: "fillInput",
      args: [value],
      run: async () => {
        await this.waitFor(this.input)
        await this.driver.fill(this.input, value)
      },
    })
  }

  /** Types into the input one key at a time, at the caret */
  typeInInput(text: string) {
    return this.act({
      name: "typeInInput",
      args: [text],
      run: async () => {
        await this.waitFor(this.input)
        await this.driver.type(text, this.input)
      },
    })
  }

  /** Starts editing with `activationMode: "click"`: a pointer on the preview, or Enter on the focused preview */
  clickPreview(options: ClickOptions = {}) {
    return this.act({
      name: "clickPreview",
      options,
      run: (interactionType) =>
        this.press({ target: this.preview, interactionType, delay: options.delay, force: options.force }),
    })
  }

  /** Starts editing with `activationMode: "dblclick"` */
  doubleClickPreview() {
    return this.act({
      name: "doubleClickPreview",
      run: async () => {
        await this.waitFor(this.preview)
        await this.driver.doubleClick(this.preview)
      },
    })
  }

  focusPreview() {
    return this.act({
      name: "focusPreview",
      run: async () => {
        await this.waitFor(this.preview)
        await this.driver.focus(this.preview)
      },
    })
  }

  // Grabbers

  async grabIsEditing() {
    return !!(await this.first(this.input))?.visible
  }

  async grabValue(): Promise<string | null> {
    return (await this.first(this.input))?.value ?? null
  }

  async grabPreviewText(): Promise<string | null> {
    return (await this.first(this.preview))?.text ?? null
  }

  // Assertions

  /** The input shows, so the editable is editing */
  seeInput() {
    return this.see({
      name: "seeInput",
      check: async () => ({ pass: await this.grabIsEditing(), actual: "input is hidden" }),
    })
  }

  dontSeeInput() {
    return this.see({
      name: "dontSeeInput",
      check: async () => ({ pass: !(await this.grabIsEditing()), actual: "input is visible" }),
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

  /** The input's accessible name */
  seeInputLabel(label: string) {
    return this.see({
      name: "seeInputLabel",
      args: [label],
      check: async () => {
        const el = await this.first(this.input)
        return { pass: el?.name === label, actual: `input is named ${JSON.stringify(el?.name ?? null)}` }
      },
    })
  }

  seePreviewText(text: string) {
    return this.see({
      name: "seePreviewText",
      args: [text],
      check: async () => {
        const actual = await this.grabPreviewText()
        return { pass: actual === text, actual: `preview text is ${JSON.stringify(actual)}` }
      },
    })
  }

  seeInputIsFocused() {
    return this.see({
      name: "seeInputIsFocused",
      check: async () => ({ pass: !!(await this.first(this.input))?.focused, actual: "input is not focused" }),
    })
  }

  seePreviewIsFocused() {
    return this.see({
      name: "seePreviewIsFocused",
      check: async () => ({ pass: !!(await this.first(this.preview))?.focused, actual: "preview is not focused" }),
    })
  }
}
