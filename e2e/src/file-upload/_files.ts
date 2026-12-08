import { expect, type Locator, type Page } from "@playwright/test"
import path from "node:path"

// File transfer for the file-upload specs: the picker, drops and pastes need Playwright's file APIs or synthetic
// DataTransfer events, which the model can't drive

export interface TestFile {
  name: string
  type?: string
  size?: number
}

export const textFixture = path.join(__dirname, "../../fixtures/text.txt")

const trigger = (page: Page) => page.locator("[data-file-upload-trigger]")
const dropzone = (page: Page) => page.locator("[data-file-upload-dropzone]").first()
export const hiddenInput = (page: Page) => page.getByTestId("input")

const toPayload = ({ name, type = "text/plain", size }: TestFile) => ({
  name,
  mimeType: type,
  buffer: size === undefined ? Buffer.from(name) : Buffer.alloc(size),
})

/** Clicks the trigger and waits for the picker */
export async function openFilePicker(page: Page) {
  const fileChooser = page.waitForEvent("filechooser")
  await trigger(page).click()
  return fileChooser
}

/** Chooses files through the picker the trigger opens */
export async function uploadFiles(page: Page, files: Array<string | TestFile>) {
  const fileChooser = await openFilePicker(page)
  await fileChooser.setFiles(files.map((file) => toPayload(typeof file === "string" ? { name: file } : file)))
}

export async function uploadFile(page: Page, filePath: string) {
  const fileChooser = await openFilePicker(page)
  await fileChooser.setFiles(filePath)
}

export function cancelFilePicker(page: Page) {
  return hiddenInput(page).dispatchEvent("cancel")
}

export function trackFileChooserEvents(page: Page) {
  let count = 0
  page.on("filechooser", () => count++)
  return {
    get count() {
      return count
    },
  }
}

export async function seeInputFiles(page: Page, names: string[]) {
  await expect
    .poll(() => hiddenInput(page).evaluate((el: HTMLInputElement) => Array.from(el.files ?? [], (f) => f.name)))
    .toEqual(names)
}

export async function trackBubbledChanges(page: Page) {
  await page.evaluate(() => {
    const events: string[][] = []
    ;(window as any).__bubbledChanges = events
    document.addEventListener("change", (event) => {
      const target = event.target as HTMLInputElement
      if (target.type === "file") events.push(Array.from(target.files ?? [], (file) => file.name))
    })
  })
}

export async function seeBubbledChanges(page: Page, changes: string[][]) {
  await expect.poll(() => page.evaluate(() => (window as any).__bubbledChanges)).toEqual(changes)
}

/** Drops files on the target with dragenter, dragover and drop, carrying real `File`s */
export async function dropFiles(page: Page, files: Array<string | TestFile>, target: Locator = dropzone(page)) {
  const handle = await page.evaluateHandle(() => {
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

export function dispatchDrag(
  page: Page,
  type: "dragover" | "dragleave",
  files = [{ name: "text.txt", type: "text/plain" }],
) {
  return dropzone(page).evaluate(
    (el, { type, files }) => {
      const dataTransfer = new DataTransfer()
      for (const file of files) dataTransfer.items.add(new File(["x"], file.name, { type: file.type }))
      el.dispatchEvent(new DragEvent(type, { dataTransfer, bubbles: true, cancelable: true }))
    },
    { type, files },
  )
}

export async function dragText(page: Page) {
  await dropzone(page).evaluate((el) => {
    const dataTransfer = new DataTransfer()
    dataTransfer.setData("text/plain", "hello")
    el.dispatchEvent(new DragEvent("dragover", { dataTransfer, bubbles: true, cancelable: true }))
  })
}

/** Drags a file into or out of the page over an element, as the browser does at the window's edge */
export async function dragFileOverPage(target: Locator, type: "dragenter" | "dragleave") {
  await target.evaluate((el, type) => {
    const dataTransfer = new DataTransfer()
    dataTransfer.items.add(new File(["x"], "a.txt", { type: "text/plain" }))
    el.dispatchEvent(new DragEvent(type, { dataTransfer, bubbles: true, cancelable: true }))
  }, type)
}

export async function dropFileFromDesktop(page: Page, target: Locator) {
  const box = await target.boundingBox()
  if (!box) throw new Error("drop target is not visible")

  const x = box.x + box.width / 2
  const y = box.y + box.height / 2
  const data = { items: [], files: [textFixture], dragOperationsMask: 1 }

  // a real drag, so the browser refuses the drop unless the page's drop effect allows it
  const cdp = await page.context().newCDPSession(page)
  await cdp.send("Input.dispatchDragEvent", { type: "dragEnter", x, y, data })
  await cdp.send("Input.dispatchDragEvent", { type: "dragOver", x, y, data })
  await cdp.send("Input.dispatchDragEvent", { type: "drop", x, y, data })
  await cdp.detach()
}

/** Drops a file on an element and checks whether something stopped the browser from opening it */
export async function seeFileDropPrevented(target: Locator, prevented = true) {
  const handled = await target.evaluate((el) => {
    const dataTransfer = new DataTransfer()
    dataTransfer.items.add(new File(["x"], "a.txt", { type: "text/plain" }))
    // false once a listener prevents the default
    return !el.dispatchEvent(new DragEvent("drop", { dataTransfer, bubbles: true, cancelable: true }))
  })
  expect(handled).toBe(prevented)
}

export async function pasteFiles(target: Locator, files: TestFile[]) {
  const payloads = files.map(toPayload).map(({ name, mimeType, buffer }) => ({ name, mimeType, data: [...buffer] }))
  await target.evaluate((el, payloads) => {
    const clipboardData = new DataTransfer()
    for (const { name, mimeType, data } of payloads) {
      clipboardData.items.add(new File([new Uint8Array(data)], name, { type: mimeType }))
    }
    el.dispatchEvent(new ClipboardEvent("paste", { clipboardData, bubbles: true, cancelable: true }))
  }, payloads)
}

export async function pasteText(target: Locator, text: string) {
  await target.evaluate((el, text) => {
    const clipboardData = new DataTransfer()
    clipboardData.setData("text/plain", text)
    el.dispatchEvent(new ClipboardEvent("paste", { clipboardData, bubbles: true, cancelable: true }))
  }, text)
}

/** Sets the file on the hidden input, then drops the input's files on the dropzone */
export async function uploadFileViaDragAndDrop(page: Page, filePath: string) {
  await hiddenInput(page).setInputFiles(filePath)
  await hiddenInput(page).evaluate((input: HTMLInputElement) => {
    const zone = document.querySelector("[data-file-upload-dropzone]")
    if (!zone || !input.files || input.files.length === 0) throw new Error("Dropzone or input not found, or no files")
    const dataTransfer = new DataTransfer()
    for (const file of Array.from(input.files)) dataTransfer.items.add(file)
    zone.dispatchEvent(new DragEvent("dragover", { bubbles: true, cancelable: true, dataTransfer }))
    zone.dispatchEvent(new DragEvent("drop", { bubbles: true, cancelable: true, dataTransfer }))
  })
  await page.locator("[data-file-upload-item]").first().waitFor({ state: "visible" })
}

export async function waitForNextFrame(page: Page) {
  await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(resolve)))
}

export async function seeHiddenInputAttribute(page: Page, name: string, value: string | null) {
  if (value === null) await expect(hiddenInput(page)).not.toHaveAttribute(name)
  else await expect(hiddenInput(page)).toHaveAttribute(name, value)
}
