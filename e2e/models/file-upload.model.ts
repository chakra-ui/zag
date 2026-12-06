import { expect, type Locator, type Page } from "@playwright/test"
import path from "node:path"
import { part, testid } from "../_utils"
import { Model } from "./model"

const DROPZONE_SELECTOR = part("file-upload", "dropzone")

export interface TestFile {
  name: string
  type?: string
  size?: number
}

const toPayload = ({ name, type = "text/plain", size }: TestFile) => ({
  name,
  mimeType: type,
  buffer: size === undefined ? Buffer.from(name) : Buffer.alloc(size),
})

export class FileUploadModel extends Model {
  constructor(public page: Page) {
    super(page)
  }

  goto(example = "basic") {
    return this.page.goto(`/file-upload/${example}`)
  }

  getChanges() {
    return this.page.locator(testid("changes")).locator("li")
  }

  async seeChanges(changes: string[]) {
    await expect(this.getChanges()).toHaveText(changes)
  }

  getAcceptedItems() {
    return this.page.locator(`${part("file-upload", "item")}[data-type="accepted"]`)
  }

  getRejectedItems() {
    return this.page.locator(`${part("file-upload", "item")}[data-type="rejected"]`)
  }

  async seeItems(names: string[]) {
    await expect(this.getAcceptedItems()).toHaveText(names.map((name) => new RegExp(name)))
  }

  async seeRejections(rejections: string[]) {
    await expect(this.getRejectedItems()).toHaveText(
      rejections.map((rejection) => {
        const [name, errors] = rejection.split(": ")
        return new RegExp(`${name}.*${errors}`)
      }),
    )
  }

  async seeHiddenInputAttribute(name: string, value: string | null) {
    if (value === null) await expect(this.getHiddenInput()).not.toHaveAttribute(name)
    else await expect(this.getHiddenInput()).toHaveAttribute(name, value)
  }

  async seeInputFiles(names: string[]) {
    await expect
      .poll(() => this.getHiddenInput().evaluate((el: HTMLInputElement) => Array.from(el.files ?? [], (f) => f.name)))
      .toEqual(names)
  }

  async trackBubbledChanges() {
    await this.page.evaluate(() => {
      const events: string[][] = []
      ;(window as any).__bubbledChanges = events
      document.addEventListener("change", (event) => {
        const target = event.target as HTMLInputElement
        if (target.type === "file") events.push(Array.from(target.files ?? [], (file) => file.name))
      })
    })
  }

  async seeBubbledChanges(changes: string[][]) {
    await expect.poll(() => this.page.evaluate(() => (window as any).__bubbledChanges)).toEqual(changes)
  }

  async cancelFilePicker() {
    await this.getHiddenInput().dispatchEvent("cancel")
  }

  async resetForm() {
    await this.page.locator("form").evaluate((form: HTMLFormElement) => form.reset())
  }

  async pasteFiles(target: Locator, files: TestFile[]) {
    const payloads = files.map(toPayload).map(({ name, mimeType, buffer }) => ({ name, mimeType, data: [...buffer] }))
    await target.evaluate((el, payloads) => {
      const clipboardData = new DataTransfer()
      for (const { name, mimeType, data } of payloads) {
        clipboardData.items.add(new File([new Uint8Array(data)], name, { type: mimeType }))
      }
      el.dispatchEvent(new ClipboardEvent("paste", { clipboardData, bubbles: true, cancelable: true }))
    }, payloads)
  }

  async pasteText(target: Locator, text: string) {
    await target.evaluate((el, text) => {
      const clipboardData = new DataTransfer()
      clipboardData.setData("text/plain", text)
      el.dispatchEvent(new ClipboardEvent("paste", { clipboardData, bubbles: true, cancelable: true }))
    }, text)
  }

  async dragText() {
    await this.getDropzone().evaluate((el) => {
      const dataTransfer = new DataTransfer()
      dataTransfer.setData("text/plain", "hello")
      el.dispatchEvent(new DragEvent("dragover", { dataTransfer, bubbles: true, cancelable: true }))
    })
  }

  /** Drags a file into or out of the page over an element, as the browser does at the window's edge */
  async dragFileOverPage(target: Locator, type: "dragenter" | "dragleave") {
    await target.evaluate((el, type) => {
      const dataTransfer = new DataTransfer()
      dataTransfer.items.add(new File(["x"], "a.txt", { type: "text/plain" }))
      el.dispatchEvent(new DragEvent(type, { dataTransfer, bubbles: true, cancelable: true }))
    }, type)
  }

  async dropFileFromDesktop(target: Locator) {
    const box = await target.boundingBox()
    if (!box) throw new Error("drop target is not visible")

    const x = box.x + box.width / 2
    const y = box.y + box.height / 2
    const data = { items: [], files: [path.join(__dirname, "../fixtures/text.txt")], dragOperationsMask: 1 }

    // a real drag, so the browser refuses the drop unless the page's drop effect allows it
    const cdp = await this.page.context().newCDPSession(this.page)
    await cdp.send("Input.dispatchDragEvent", { type: "dragEnter", x, y, data })
    await cdp.send("Input.dispatchDragEvent", { type: "dragOver", x, y, data })
    await cdp.send("Input.dispatchDragEvent", { type: "drop", x, y, data })
    await cdp.detach()
  }

  /** Drops a file on an element and checks whether something stopped the browser from opening it */
  async seeFileDropPrevented(target: Locator, prevented = true) {
    const handled = await target.evaluate((el) => {
      const dataTransfer = new DataTransfer()
      dataTransfer.items.add(new File(["x"], "a.txt", { type: "text/plain" }))
      // false once a listener prevents the default
      return !el.dispatchEvent(new DragEvent("drop", { dataTransfer, bubbles: true, cancelable: true }))
    })
    expect(handled).toBe(prevented)
  }

  async clickClearTrigger() {
    await this.page.locator(part("file-upload", "clear-trigger")).click()
  }

  async dropFiles(files: Array<string | TestFile>, target: Locator = this.getDropzone()) {
    const handle = await this.page.evaluateHandle(() => {
      const input = document.createElement("input")
      input.type = "file"
      input.multiple = true
      input.hidden = true
      document.body.append(input)
      return input
    })
    const paths = files.filter((file): file is string => typeof file === "string")
    const payloads = files.filter((file): file is TestFile => typeof file !== "string").map(toPayload)
    await handle.asElement()!.setInputFiles(paths.length ? paths : payloads)
    await target.evaluate((el, input) => {
      const dataTransfer = new DataTransfer()
      for (const file of Array.from(input.files ?? [])) dataTransfer.items.add(file)
      el.dispatchEvent(new DragEvent("dragenter", { dataTransfer, bubbles: true, cancelable: true }))
      el.dispatchEvent(new DragEvent("dragover", { dataTransfer, bubbles: true, cancelable: true }))
      el.dispatchEvent(new DragEvent("drop", { dataTransfer, bubbles: true, cancelable: true }))
      input.remove()
    }, handle)
  }

  getDropzone() {
    return this.page.locator(part("file-upload", "dropzone")).first()
  }

  getTrigger() {
    return this.page.locator(part("file-upload", "trigger"))
  }

  getHiddenInput() {
    return this.page.locator(testid("input"))
  }

  getItem() {
    return this.page.locator(part("file-upload", "item")).first()
  }

  getRemoveTrigger() {
    return this.page.locator(part("file-upload", "item-remove-trigger")).first()
  }

  getRemoveTriggers() {
    return this.page.locator(part("file-upload", "item-remove-trigger"))
  }

  getLiveRegion() {
    return this.page.locator(part("file-upload", "root")).locator("[data-live-announcer]")
  }

  async focusDropzone() {
    await this.getDropzone().focus()
  }

  async focusTrigger() {
    await this.getTrigger().focus()
  }

  async clickTrigger() {
    await this.getTrigger().click()
  }

  async seeDropzoneIsFocused() {
    await expect(this.getDropzone()).toBeFocused()
  }

  async seeItem(fileName: string) {
    const item = this.getItem()
    await expect(item).toBeVisible()
    await expect(item).toContainText(fileName)
  }

  async seeRemoveTrigger() {
    await expect(this.getRemoveTrigger()).toBeVisible()
  }

  async seeTriggerIsDisabled() {
    await expect(this.getTrigger()).toBeDisabled()
  }

  async seeHiddenInputIsDisabled() {
    await expect(this.getHiddenInput()).toBeDisabled()
  }

  async seeHiddenInputIsEnabled() {
    await expect(this.getHiddenInput()).toBeEnabled()
  }

  async openFilePicker() {
    const fileChooserPromise = this.page.waitForEvent("filechooser")
    await this.clickTrigger()
    return await fileChooserPromise
  }

  async openFilePickerWithKeyboard() {
    const fileChooserPromise = this.page.waitForEvent("filechooser")
    await this.focusTrigger()
    await this.pressKey("Enter")
    return await fileChooserPromise
  }

  dispatchDrag(type: "dragover" | "dragleave", files = [{ name: "text.txt", type: "text/plain" }]) {
    return this.getDropzone().evaluate(
      (el, { type, files }) => {
        const dataTransfer = new DataTransfer()
        for (const file of files) dataTransfer.items.add(new File(["x"], file.name, { type: file.type }))
        el.dispatchEvent(new DragEvent(type, { dataTransfer, bubbles: true, cancelable: true }))
      },
      { type, files },
    )
  }

  async seeDragStatus(status: "accept" | "reject" | null) {
    const dropzone = this.getDropzone()
    for (const name of ["accept", "reject"]) {
      if (name === status) await expect(dropzone).toHaveAttribute(`data-drag-${name}`, "")
      else await expect(dropzone).not.toHaveAttribute(`data-drag-${name}`)
    }
  }

  async seeDragging(dragging = true) {
    const root = this.page.locator(part("file-upload", "root"))
    if (dragging) await expect(root).toHaveAttribute("data-dragging", "")
    else await expect(root).not.toHaveAttribute("data-dragging")
  }

  async waitForNextFrame() {
    await this.page.evaluate(() => new Promise((resolve) => requestAnimationFrame(resolve)))
  }

  trackFileChooserEvents() {
    let count = 0
    this.page.on("filechooser", () => count++)
    return {
      get count() {
        return count
      },
    }
  }

  async uploadFile(filePath: string) {
    const fileChooser = await this.openFilePicker()
    await fileChooser.setFiles(filePath)
  }

  async uploadFiles(files: Array<string | TestFile>) {
    const fileChooser = await this.openFilePicker()
    await fileChooser.setFiles(files.map((file) => toPayload(typeof file === "string" ? { name: file } : file)))
  }

  async removeFileAt(index: number) {
    await this.getRemoveTriggers().nth(index).click()
  }

  async seeRemoveTriggerIsFocused(index: number) {
    await expect(this.getRemoveTriggers().nth(index)).toBeFocused()
  }

  async seeTriggerIsFocused() {
    await expect(this.getTrigger()).toBeFocused()
  }

  async seeAnnouncement(text: string) {
    await expect(this.getLiveRegion()).toHaveText(text)
  }

  async uploadFileViaDropzone(filePath: string) {
    const fileChooserPromise = this.page.waitForEvent("filechooser")
    await this.getDropzone().click()
    const fileChooser = await fileChooserPromise
    await fileChooser.setFiles(filePath)
  }

  async uploadFileViaDragAndDrop(filePath: string) {
    // Use Playwright's setInputFiles to set files on the hidden input
    // Then simulate drag and drop events
    await this.getHiddenInput().setInputFiles(filePath)

    // Now simulate drag and drop by creating a DataTransfer from the input's files
    await this.page.evaluate(
      async ({ dropzoneSelector, inputSelector }) => {
        const dropzone = document.querySelector(dropzoneSelector)
        const input = document.querySelector(inputSelector) as HTMLInputElement
        if (!dropzone || !input || !input.files || input.files.length === 0) {
          throw new Error("Dropzone or input not found, or no files")
        }

        // Create DataTransfer from the input's files
        const dataTransfer = new DataTransfer()
        for (let i = 0; i < input.files.length; i++) {
          dataTransfer.items.add(input.files[i])
        }

        // Dispatch dragover event
        const dragOverEvent = new DragEvent("dragover", {
          bubbles: true,
          cancelable: true,
          dataTransfer,
        })
        dropzone.dispatchEvent(dragOverEvent)

        // Dispatch drop event - this triggers async file processing
        const dropEvent = new DragEvent("drop", {
          bubbles: true,
          cancelable: true,
          dataTransfer,
        })
        dropzone.dispatchEvent(dropEvent)
      },
      {
        dropzoneSelector: DROPZONE_SELECTOR,
        inputSelector: testid("input"),
      },
    )

    // Wait for file item to appear (no timeout needed, waitFor has its own timeout)
    await this.getItem().waitFor({ state: "visible" })
  }

  async seeFileDetails(fileName: string, fileSize?: string) {
    const item = this.getItem()
    await expect(item).toBeVisible()
    await expect(item).toContainText(fileName)
    if (fileSize) {
      await expect(item).toContainText(fileSize)
    }
  }

  async removeFile() {
    await this.getRemoveTrigger().click()
  }

  async seeNoFiles() {
    await expect(this.getItem()).not.toBeVisible()
  }
}
