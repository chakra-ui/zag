import { test, expect } from "./_test"
import path from "node:path"
import { FileUploadModel } from "./models/file-upload.model"

let I: FileUploadModel

test.describe("file-upload", () => {
  test.beforeEach(async ({ page }) => {
    I = new FileUploadModel(page)
    await I.goto()
  })

  test("should have no accessibility violations", async () => {
    await I.checkAccessibility()
  })

  test("should have no accessibility violations with files in the list", async () => {
    await I.uploadFiles(["a.txt"])
    await I.seeItems(["a.txt"])
    await I.checkAccessibility()
  })

  test("should have no accessibility violations while dragging", async () => {
    await I.dispatchDrag("dragover")
    await I.seeDragging()
    await I.checkAccessibility()
  })

  test("should have no accessibility violations when disabled", async () => {
    await I.controls.bool("disabled")
    await I.checkAccessibility()
  })

  test("should be focused when page is tabbed", async () => {
    await I.page.click("main")
    await I.pressKey("Tab")
    await I.seeDropzoneIsFocused()
  })

  test("disabling the dropzone mid-drag ends the drag", async () => {
    await I.dispatchDrag("dragover")
    await I.seeDragging()

    await I.controls.bool("disabled", true)
    await I.dispatchDrag("dragleave")
    await I.controls.bool("disabled", false)

    await I.seeDragging(false)
    const fileChooser = await I.openFilePicker()
    expect(fileChooser).toBeDefined()
  })

  test("should open file picker on trigger click", async () => {
    const fileChooser = await I.openFilePicker()
    expect(fileChooser).toBeDefined()
  })

  test("should display chosen file", async () => {
    const fileChooser = await I.openFilePicker()
    await fileChooser.setFiles(path.join(__dirname, "fixtures/text.txt"))

    await I.seeItem("text.txt")
    await I.seeRemoveTrigger()
  })

  test("should upload file via trigger click", async () => {
    const filePath = path.join(__dirname, "fixtures/text.txt")
    await I.uploadFile(filePath)

    await I.seeFileDetails("text.txt")
    await I.seeRemoveTrigger()
  })

  test("should upload file via dropzone click", async () => {
    const filePath = path.join(__dirname, "fixtures/text.txt")
    await I.uploadFileViaDropzone(filePath)

    await I.seeFileDetails("text.txt")
    await I.seeRemoveTrigger()
  })

  test("should upload file via drag and drop", async () => {
    const filePath = path.join(__dirname, "fixtures/text.txt")
    await I.uploadFileViaDragAndDrop(filePath)

    await I.seeFileDetails("text.txt")
    await I.seeRemoveTrigger()
  })

  test("should remove an uploaded file", async () => {
    const filePath = path.join(__dirname, "fixtures/text.txt")
    await I.uploadFile(filePath)

    await I.seeFileDetails("text.txt")
    await I.removeFile()
    await I.seeNoFiles()
  })

  test("should focus the next item's remove trigger after removing an item", async () => {
    await I.controls.bool("multiple")
    await I.uploadFiles(["a.txt", "b.txt", "c.txt"])

    await I.removeFileAt(0)
    await I.seeRemoveTriggerIsFocused(0)
    await expect(I.getItem()).toContainText("b.txt")
  })

  test("should focus the previous item's remove trigger after removing the last item", async () => {
    await I.controls.bool("multiple")
    await I.uploadFiles(["a.txt", "b.txt"])

    await I.removeFileAt(1)
    await I.seeRemoveTriggerIsFocused(0)
  })

  test("should focus the trigger after deleting the only item", async () => {
    await I.uploadFile(path.join(__dirname, "fixtures/text.txt"))

    await I.removeFile()
    await I.seeNoFiles()
    await I.seeTriggerIsFocused()
  })

  test("should announce added files", async () => {
    await I.controls.bool("multiple")
    await I.uploadFiles(["a.txt", "b.txt", "c.txt"])

    await I.seeAnnouncement("a.txt, b.txt, c.txt added")
  })

  test("should announce the removed file", async () => {
    await I.controls.bool("multiple")
    await I.uploadFiles(["a.txt", "b.txt", "c.txt"])

    await I.removeFileAt(0)
    await I.seeAnnouncement("a.txt removed")
  })

  test("a picked file reaches the form only after it's accepted", async () => {
    await I.controls.text("accept", "image/*")
    await I.trackBubbledChanges()

    await I.uploadFiles([{ name: "photo.png", type: "image/png" }])
    await I.seeBubbledChanges([["photo.png"]])

    await I.uploadFiles(["notes.txt"])
    await I.seeAnnouncement("notes.txt rejected")
    await I.seeBubbledChanges([["photo.png"]])
    await I.seeInputFiles(["photo.png"])
  })

  test("should announce rejected files", async () => {
    await I.controls.text("accept", "image/*")
    await I.uploadFiles(["a.txt"])

    await I.seeAnnouncement("a.txt rejected")
  })

  test("should have disabled attributes when disabled", async () => {
    await I.controls.bool("disabled")
    await I.seeTriggerIsDisabled()
    await I.seeHiddenInputIsDisabled()
  })

  test("should keep the hidden input enabled when read-only", async () => {
    await I.controls.bool("readOnly")
    await I.seeHiddenInputIsEnabled()
  })

  test("should not open the picker through the hidden input when read-only", async () => {
    await I.controls.bool("readOnly")

    const tracker = I.trackFileChooserEvents()
    await I.getHiddenInput().evaluate((input: HTMLInputElement) => input.click())
    await I.waitForNextFrame()

    expect(tracker.count).toBe(0)
  })

  test("should not reopen file picker after ESC key", async () => {
    await I.page.click("main")
    await I.pressKey("Tab")

    const tracker = I.trackFileChooserEvents()
    const fileChooser = await I.openFilePickerWithKeyboard()
    expect(fileChooser).toBeDefined()
    expect(tracker.count).toBe(1)

    await I.pressKey("Escape")
    await I.waitForNextFrame()

    expect(tracker.count).toBe(1)
  })

  test("should not open file picker twice when clicking trigger inside dropzone", async () => {
    const tracker = I.trackFileChooserEvents()
    const fileChooser = await I.openFilePicker()
    expect(fileChooser).toBeDefined()

    await I.waitForNextFrame()

    expect(tracker.count).toBe(1)
  })
})

test.describe("file-upload / drag status", () => {
  test.beforeEach(async ({ page }) => {
    I = new FileUploadModel(page)
    await I.goto()
    await I.clickControls()
  })

  test("files of an accepted type are marked as acceptable", async () => {
    await I.controls.text("accept", "image/*")
    await I.dispatchDrag("dragover", [{ name: "photo.png", type: "image/png" }])
    await I.seeDragStatus("accept")
  })

  test("a file of a type that accept rules out is marked as rejected", async () => {
    await I.controls.text("accept", "image/*")
    await I.dispatchDrag("dragover", [{ name: "doc.pdf", type: "application/pdf" }])
    await I.seeDragStatus("reject")
  })

  test("more than one file without multiple is marked as rejected", async () => {
    await I.dispatchDrag("dragover", [
      { name: "a.txt", type: "text/plain" },
      { name: "b.txt", type: "text/plain" },
    ])
    await I.seeDragStatus("reject")
  })

  test("dropping clears the status", async () => {
    await I.uploadFileViaDragAndDrop(path.join(__dirname, "fixtures/text.txt"))
    await I.seeItem("text.txt")
    await I.seeDragStatus(null)
  })

  test("leaving the dropzone clears the status", async () => {
    await I.dispatchDrag("dragover")
    await I.seeDragStatus("accept")
    await I.dispatchDrag("dragleave")
    await I.seeDragStatus(null)
  })
})

test.describe("file-upload / form events", () => {
  let I: FileUploadModel

  test.beforeEach(async ({ page }) => {
    I = new FileUploadModel(page)
    await I.goto("form")
    await I.trackBubbledChanges()
  })

  test("removing a file fires change", async () => {
    await I.removeFileAt(0)
    await I.seeBubbledChanges([[]])
  })
})

test.describe("file-upload / react hook form", () => {
  let I: FileUploadModel

  test.beforeEach(async ({ page }) => {
    I = new FileUploadModel(page)
    await I.goto("react-hook-form")
  })

  test("the form sees picked and removed files", async () => {
    await I.uploadFiles(["notes.txt"])
    await I.clickButton("Submit")
    await I.dontSee("This is required")

    await I.removeFileAt(0)
    await I.clickButton("Submit")
    await I.see("This is required")
  })
})
