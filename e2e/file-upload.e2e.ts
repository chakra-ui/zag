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
    await I.seeDeleteTrigger()
  })

  test("should upload file via trigger click", async () => {
    const filePath = path.join(__dirname, "fixtures/text.txt")
    await I.uploadFile(filePath)

    await I.seeFileDetails("text.txt")
    await I.seeDeleteTrigger()
  })

  test("should upload file via dropzone click", async () => {
    const filePath = path.join(__dirname, "fixtures/text.txt")
    await I.uploadFileViaDropzone(filePath)

    await I.seeFileDetails("text.txt")
    await I.seeDeleteTrigger()
  })

  test("should upload file via drag and drop", async () => {
    const filePath = path.join(__dirname, "fixtures/text.txt")
    await I.uploadFileViaDragAndDrop(filePath)

    await I.seeFileDetails("text.txt")
    await I.seeDeleteTrigger()
  })

  test("should delete uploaded file", async () => {
    const filePath = path.join(__dirname, "fixtures/text.txt")
    await I.uploadFile(filePath)

    await I.seeFileDetails("text.txt")
    await I.deleteFile()
    await I.seeNoFiles()
  })

  test("should keep the file in the input when the picker is canceled", async () => {
    await I.uploadFiles([{ name: "a.txt", type: "text/plain" }])
    await I.seeInputFiles(["a.txt"])

    await I.cancelFilePicker()
    await I.seeAcceptedFiles(["a.txt"])
    await I.seeInputFiles(["a.txt"])
  })

  test("should keep a rejected file out of the input", async () => {
    await I.controls.text("accept", "text/plain")
    await I.uploadFiles([{ name: "a.txt", type: "text/plain" }])
    await I.seeInputFiles(["a.txt"])

    await I.uploadFiles([{ name: "b.pdf", type: "application/pdf" }])
    await I.seeAcceptedFiles(["a.txt"])
    await I.seeInputFiles(["a.txt"])
  })

  test("should have disabled attributes when disabled", async () => {
    await I.controls.bool("disabled")
    await I.seeTriggerIsDisabled()
    await I.seeHiddenInputIsDisabled()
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

  test("should accept any file with a */* accept", async () => {
    await I.controls.text("accept", "*/*")
    await I.uploadFiles([{ name: "a.pdf", type: "application/pdf" }])
    await I.seeAcceptedFiles(["a.pdf"])
  })
})

test.describe("file-upload / accept list", () => {
  test.beforeEach(async ({ page }) => {
    I = new FileUploadModel(page)
    await I.goto("/file-upload/with-rejections")
  })

  test("should accept only files that match a wildcard type", async () => {
    await I.uploadFiles([
      { name: "a.png", type: "image/png" },
      { name: "b.woff2", type: "font/woff2" },
      { name: "c.pdf", type: "application/pdf" },
    ])
    await I.seeAcceptedFiles(["a.png", "b.woff2"])
    await I.seeRejectedFiles(["c.pdf"])
  })
})
