import { Model, partSelector } from "../model"
import type { ClickOptions, TextMatch, TextMatchOptions } from "../types"

const root = partSelector("file-upload", "root")
const item = partSelector("file-upload", "item")
const removeTrigger = partSelector("file-upload", "item-remove-trigger")

export interface ItemOptions {
  /** The item's position in the list, in DOM order. @default 0 */
  index?: number | undefined
}

export type DragStatus = "accept" | "reject" | "none"

/**
 * Drives a file upload through its trigger, dropzone and file list. Choosing or dropping files needs the runner's
 * file APIs, so tests do that themselves; the model checks what the component shows
 */
export class FileUploadModel extends Model {
  static readonly anchor = root
  readonly component = "FileUpload"

  get rootPart() {
    return this.find({ from: this.root(), name: "root", css: root, self: true })
  }

  get dropzone() {
    return this.find({ from: this.rootPart, name: "dropzone", css: partSelector("file-upload", "dropzone") })
  }

  get trigger() {
    return this.find({ from: this.rootPart, name: "trigger", css: partSelector("file-upload", "trigger") })
  }

  get clearTrigger() {
    return this.find({ from: this.rootPart, name: "clearTrigger", css: partSelector("file-upload", "clear-trigger") })
  }

  /** The hidden file input that the picker fills and forms submit */
  get hiddenInput() {
    return this.find({ from: this.rootPart, name: "hiddenInput", css: 'input[type="file"]' })
  }

  get acceptedItems() {
    return this.find({ from: this.rootPart, name: "acceptedItems", css: `${item}[data-type="accepted"]` })
  }

  get rejectedItems() {
    return this.find({ from: this.rootPart, name: "rejectedItems", css: `${item}[data-type="rejected"]` })
  }

  /** The accepted item whose text matches, like its file name */
  item(name: TextMatch, options: TextMatchOptions = {}) {
    const css = `${item}[data-type="accepted"]`
    return this.find({ from: this.rootPart, name: `item(${String(name)})`, css, text: name, exact: options.exact })
  }

  /** The remove trigger of the accepted item at `index` */
  itemRemoveTrigger(options: ItemOptions = {}) {
    const index = options.index ?? 0
    const accepted = `${item}[data-type="accepted"]`
    const css = `${accepted}:nth-child(${index + 1} of ${accepted}) ${removeTrigger}`
    return this.find({ from: this.rootPart, name: `itemRemoveTrigger(${index})`, css })
  }

  /** The polite live region the component announces added, removed and rejected files in */
  get liveRegion() {
    return this.find({ from: this.rootPart, name: "liveRegion", css: "[data-live-announcer]" })
  }

  protected parts() {
    return {
      root: this.rootPart,
      dropzone: this.dropzone,
      trigger: this.trigger,
      hiddenInput: this.hiddenInput,
      acceptedItems: this.acceptedItems,
    }
  }

  private indexArgs(options: ItemOptions) {
    return options.index ? [{ index: options.index }] : []
  }

  // Actions

  /** Opens the file picker */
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

  /** Opens the file picker, unless the dropzone is set to ignore clicks */
  clickDropzone(options: ClickOptions = {}) {
    return this.act({
      name: "clickDropzone",
      options,
      run: (interactionType) =>
        this.press({ target: this.dropzone, interactionType, delay: options.delay, force: options.force }),
    })
  }

  focusDropzone() {
    return this.act({
      name: "focusDropzone",
      run: async () => {
        await this.waitFor(this.dropzone)
        await this.driver.focus(this.dropzone)
      },
    })
  }

  clickClearTrigger(options: ClickOptions = {}) {
    return this.act({
      name: "clickClearTrigger",
      options,
      run: (interactionType) =>
        this.press({ target: this.clearTrigger, interactionType, delay: options.delay, force: options.force }),
    })
  }

  /** Removes the accepted item at `index` */
  clickItemRemoveTrigger(options: ClickOptions & ItemOptions = {}) {
    return this.act({
      name: "clickItemRemoveTrigger",
      args: this.indexArgs(options),
      options,
      run: (interactionType) =>
        this.press({
          target: this.itemRemoveTrigger(options),
          interactionType,
          delay: options.delay,
          force: options.force,
        }),
    })
  }

  // Grabbers

  /** The text of each accepted item, in order */
  async grabItemTexts(): Promise<string[]> {
    return (await this.driver.snapshot(this.acceptedItems)).map((el) => el.text)
  }

  async grabRejectionTexts(): Promise<string[]> {
    return (await this.driver.snapshot(this.rejectedItems)).map((el) => el.text)
  }

  // Assertions

  /** The accepted items, in order: each one's text contains its name. An empty list means there are none */
  seeItems(names: string[]) {
    return this.see({
      name: "seeItems",
      args: [names],
      check: async () => {
        const actual = await this.grabItemTexts()
        const pass = actual.length === names.length && names.every((name, i) => actual[i].includes(name))
        return { pass, actual: `items are ${JSON.stringify(actual)}` }
      },
    })
  }

  /** An accepted item with this text is visible */
  seeItem(name: TextMatch, options: TextMatchOptions = {}) {
    return this.see({
      name: "seeItem",
      args: [name],
      check: async () => ({ pass: !!(await this.first(this.item(name, options)))?.visible, actual: "no such item" }),
    })
  }

  dontSeeItem(name: TextMatch, options: TextMatchOptions = {}) {
    return this.see({
      name: "dontSeeItem",
      args: [name],
      check: async () => ({ pass: !(await this.first(this.item(name, options)))?.visible, actual: "item is visible" }),
    })
  }

  /** The rejected items, in order, as `"name: ERROR_CODE"`; each one's text contains both */
  seeRejections(rejections: string[]) {
    return this.see({
      name: "seeRejections",
      args: [rejections],
      check: async () => {
        const actual = await this.grabRejectionTexts()
        const pass =
          actual.length === rejections.length &&
          rejections.every((rejection, i) => {
            const [name, errors] = rejection.split(": ")
            const at = actual[i].indexOf(name)
            return at !== -1 && actual[i].indexOf(errors, at + name.length) !== -1
          })
        return { pass, actual: `rejections are ${JSON.stringify(actual)}` }
      },
    })
  }

  seeItemRemoveTrigger(options: ItemOptions = {}) {
    return this.see({
      name: "seeItemRemoveTrigger",
      args: this.indexArgs(options),
      check: async () => {
        const el = await this.first(this.itemRemoveTrigger(options))
        return { pass: !!el?.visible, actual: "remove trigger is not visible" }
      },
    })
  }

  seeItemRemoveTriggerIsFocused(options: ItemOptions = {}) {
    return this.see({
      name: "seeItemRemoveTriggerIsFocused",
      args: this.indexArgs(options),
      check: async () => {
        const el = await this.first(this.itemRemoveTrigger(options))
        return { pass: !!el?.focused, actual: el ? "remove trigger is not focused" : "no remove trigger" }
      },
    })
  }

  seeTriggerIsFocused() {
    return this.see({
      name: "seeTriggerIsFocused",
      check: async () => ({ pass: !!(await this.first(this.trigger))?.focused, actual: "trigger is not focused" }),
    })
  }

  seeDropzoneIsFocused() {
    return this.see({
      name: "seeDropzoneIsFocused",
      check: async () => ({ pass: !!(await this.first(this.dropzone))?.focused, actual: "dropzone is not focused" }),
    })
  }

  seeTriggerIsDisabled() {
    return this.see({
      name: "seeTriggerIsDisabled",
      check: async () => ({ pass: !!(await this.first(this.trigger))?.disabled, actual: "trigger is enabled" }),
    })
  }

  dontSeeTriggerIsDisabled() {
    return this.see({
      name: "dontSeeTriggerIsDisabled",
      check: async () => {
        const el = await this.first(this.trigger)
        return { pass: !!el && !el.disabled, actual: "trigger is disabled" }
      },
    })
  }

  /** The hidden input is natively disabled, so no files are submitted */
  seeHiddenInputIsDisabled() {
    return this.see({
      name: "seeHiddenInputIsDisabled",
      check: async () => {
        const el = await this.first(this.hiddenInput)
        return { pass: el?.attrs.disabled != null, actual: "hidden input is enabled" }
      },
    })
  }

  dontSeeHiddenInputIsDisabled() {
    return this.see({
      name: "dontSeeHiddenInputIsDisabled",
      check: async () => {
        const el = await this.first(this.hiddenInput)
        return { pass: !!el && el.attrs.disabled == null, actual: "hidden input is disabled" }
      },
    })
  }

  /** Files are being dragged over the component */
  seeIsDragging() {
    return this.see({
      name: "seeIsDragging",
      check: async () => {
        const el = await this.first(this.rootPart)
        return { pass: el?.attrs["data-dragging"] != null, actual: "not dragging" }
      },
    })
  }

  dontSeeIsDragging() {
    return this.see({
      name: "dontSeeIsDragging",
      check: async () => {
        const el = await this.first(this.rootPart)
        return { pass: !!el && el.attrs["data-dragging"] == null, actual: "dragging" }
      },
    })
  }

  /** Whether the dropzone would take the dragged files: `accept`, `reject`, or `none` when nothing is dragged */
  seeDragStatus(status: DragStatus) {
    return this.see({
      name: "seeDragStatus",
      args: [status],
      check: async () => {
        const el = await this.first(this.dropzone)
        const accept = el?.attrs["data-drag-accept"] != null
        const reject = el?.attrs["data-drag-reject"] != null
        const actual = accept ? "accept" : reject ? "reject" : "none"
        return { pass: !!el && !(accept && reject) && actual === status, actual: `drag status is ${actual}` }
      },
    })
  }

  /** The live region announces this text */
  seeAnnouncement(text: string) {
    return this.see({
      name: "seeAnnouncement",
      args: [text],
      check: async () => {
        const actual = (await this.first(this.liveRegion))?.text
        return { pass: actual === text, actual: `announcement is ${JSON.stringify(actual)}` }
      },
    })
  }
}
