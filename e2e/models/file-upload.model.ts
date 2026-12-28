import { expect, type Page } from "@playwright/test"
import { part, testid } from "../_utils"
import { Model } from "./model"

const DROPZONE_SELECTOR = part("dropzone")

export class FileUploadModel extends Model {
  constructor(public page: Page) {
    super(page)
  }

  goto(url = "/file-upload/basic") {
    return this.page.goto(url)
  }

  getDropzone() {
    return this.page.locator(part("dropzone"))
  }

  getTrigger() {
    return this.page.locator(part("trigger"))
  }

  getHiddenInput() {
    return this.page.locator("input[type=file]")
  }

  getItem() {
    return this.page.locator(part("item")).first()
  }

  getDeleteTrigger() {
    return this.page.locator(part("item-delete-trigger")).first()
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

  async seeDeleteTrigger() {
    await expect(this.getDeleteTrigger()).toBeVisible()
  }

  async seeTriggerIsDisabled() {
    await expect(this.getTrigger()).toBeDisabled()
  }

  async seeHiddenInputIsDisabled() {
    await expect(this.getHiddenInput()).toBeDisabled()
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

  dispatchDrag(type: "dragover" | "dragleave") {
    return this.getDropzone().evaluate((el, type) => {
      const dataTransfer = new DataTransfer()
      dataTransfer.items.add(new File(["text"], "text.txt", { type: "text/plain" }))
      el.dispatchEvent(new DragEvent(type, { dataTransfer, bubbles: true, cancelable: true }))
    }, type)
  }

  async seeDragging(dragging = true) {
    const root = this.page.locator("[data-scope=file-upload][data-part=root]")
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

  /** Uploads empty files with these names and types */
  async uploadFiles(files: { name: string; type: string }[]) {
    const fileChooser = await this.openFilePicker()
    await fileChooser.setFiles(files.map(({ name, type }) => ({ name, mimeType: type, buffer: Buffer.alloc(0) })))
  }

  private getItemNames(type: "accepted" | "rejected") {
    return this.page.locator(`${part("item")}[data-type=${type}] b`)
  }

  seeAcceptedFiles(names: string[]) {
    return expect(this.getItemNames("accepted")).toHaveText(names)
  }

  seeRejectedFiles(names: string[]) {
    return expect(this.getItemNames("rejected")).toHaveText(names)
  }

  /** Opens the file picker and closes it without choosing a file */
  async cancelFilePicker() {
    await this.openFilePicker()
    await this.getHiddenInput().dispatchEvent("cancel", { bubbles: true })
  }

  /** The files a form submits */
  async seeInputFiles(names: string[]) {
    await expect
      .poll(() => this.getHiddenInput().evaluate((el: HTMLInputElement) => Array.from(el.files ?? [], (f) => f.name)))
      .toEqual(names)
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

  async deleteFile() {
    await this.getDeleteTrigger().click()
  }

  async seeNoFiles() {
    await expect(this.getItem()).not.toBeVisible()
  }
}
