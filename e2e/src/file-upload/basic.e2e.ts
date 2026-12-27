import { FileUploadModel } from "@zag-js/testing/playwright"
import { test, expect } from "../../_test"
import {
  dispatchDrag,
  hiddenInput,
  openFilePicker,
  seeBubbledChanges,
  seeInputFiles,
  textFixture,
  trackBubbledChanges,
  trackFileChooserEvents,
  uploadFile,
  uploadFileViaDragAndDrop,
  uploadFiles,
  waitForNextFrame,
} from "./_files"

let I: FileUploadModel

test.describe("file-upload", () => {
  test.beforeEach(async ({ page }) => {
    I = new FileUploadModel({ page })
    await page.goto("/file-upload/basic")
  })

  test("should have no accessibility violations", async () => {
    await I.checkAccessibility()
  })

  test("should mark the root invalid", async ({ page, controls }) => {
    const root = page.locator("[data-file-upload-root]")
    await expect(root).not.toHaveAttribute("data-invalid")
    await controls.bool("invalid")
    await expect(root).toHaveAttribute("data-invalid", "")
  })

  test("should have no accessibility violations with files in the list", async ({ page }) => {
    await uploadFiles(page, ["a.txt"])
    await I.seeItems(["a.txt"])
    await I.checkAccessibility()
  })

  test("should have no accessibility violations while dragging", async ({ page }) => {
    await dispatchDrag(page, "dragover")
    await I.seeIsDragging()
    await I.checkAccessibility()
  })

  test("should have no accessibility violations when disabled", async ({ controls }) => {
    await controls.bool("disabled")
    await I.checkAccessibility()
  })

  test("should be focused when page is tabbed", async ({ page }) => {
    await page.click("main")
    await I.pressKey("Tab")
    await I.seeDropzoneIsFocused()
  })

  test("disabling the dropzone mid-drag ends the drag", async ({ page, controls }) => {
    await dispatchDrag(page, "dragover")
    await I.seeIsDragging()

    await controls.bool("disabled", true)
    await dispatchDrag(page, "dragleave")
    await controls.bool("disabled", false)

    await I.dontSeeIsDragging()
    const fileChooser = await openFilePicker(page)
    expect(fileChooser).toBeDefined()
  })

  test("should open file picker on trigger click", async ({ page }) => {
    const fileChooser = await openFilePicker(page)
    expect(fileChooser).toBeDefined()
  })

  test("should display chosen file", async ({ page }) => {
    const fileChooser = await openFilePicker(page)
    await fileChooser.setFiles(textFixture)

    await I.seeItem("text.txt")
    await I.seeItemRemoveTrigger()
  })

  test("should upload file via trigger click", async ({ page }) => {
    const filePath = textFixture
    await uploadFile(page, filePath)

    await I.seeItem("text.txt")
    await I.seeItemRemoveTrigger()
  })

  test("should upload file via dropzone click", async ({ page }) => {
    const filePath = textFixture
    const chooser = page.waitForEvent("filechooser")
    await I.clickDropzone()
    await (await chooser).setFiles(filePath)

    await I.seeItem("text.txt")
    await I.seeItemRemoveTrigger()
  })

  test("should upload file via drag and drop", async ({ page }) => {
    const filePath = textFixture
    await uploadFileViaDragAndDrop(page, filePath)

    await I.seeItem("text.txt")
    await I.seeItemRemoveTrigger()
  })

  test("should remove an uploaded file", async ({ page }) => {
    const filePath = textFixture
    await uploadFile(page, filePath)

    await I.seeItem("text.txt")
    await I.clickItemRemoveTrigger()
    await I.seeItems([])
  })

  test("should focus the next item's remove trigger after removing an item", async ({ page, controls }) => {
    await controls.bool("multiple")
    await uploadFiles(page, ["a.txt", "b.txt", "c.txt"])

    await I.clickItemRemoveTrigger()
    await I.seeItemRemoveTriggerIsFocused()
    await expect(page.locator("[data-file-upload-item]").first()).toContainText("b.txt")
  })

  test("should focus the previous item's remove trigger after removing the last item", async ({ page, controls }) => {
    await controls.bool("multiple")
    await uploadFiles(page, ["a.txt", "b.txt"])

    await I.clickItemRemoveTrigger({ index: 1 })
    await I.seeItemRemoveTriggerIsFocused()
  })

  test("should focus the trigger after deleting the only item", async ({ page }) => {
    await uploadFile(page, textFixture)

    await I.clickItemRemoveTrigger()
    await I.seeItems([])
    await I.seeTriggerIsFocused()
  })

  test("should announce added files", async ({ page, controls }) => {
    await controls.bool("multiple")
    await uploadFiles(page, ["a.txt", "b.txt", "c.txt"])

    await I.seeAnnouncement("a.txt, b.txt, c.txt added")
  })

  test("should announce the removed file", async ({ page, controls }) => {
    await controls.bool("multiple")
    await uploadFiles(page, ["a.txt", "b.txt", "c.txt"])

    await I.clickItemRemoveTrigger()
    await I.seeAnnouncement("a.txt removed")
  })

  test("a picked file reaches the form only after it's accepted", async ({ page, controls }) => {
    await controls.text("accept", "image/*")
    await trackBubbledChanges(page)

    await uploadFiles(page, [{ name: "photo.png", type: "image/png" }])
    await seeBubbledChanges(page, [["photo.png"]])

    await uploadFiles(page, ["notes.txt"])
    await I.seeAnnouncement("notes.txt rejected")
    await seeBubbledChanges(page, [["photo.png"]])
    await seeInputFiles(page, ["photo.png"])
  })

  test("should announce rejected files", async ({ page, controls }) => {
    await controls.text("accept", "image/*")
    await uploadFiles(page, ["a.txt"])

    await I.seeAnnouncement("a.txt rejected")
  })

  test("should have disabled attributes when disabled", async ({ controls }) => {
    await controls.bool("disabled")
    await I.seeTriggerIsDisabled()
    await I.seeHiddenInputIsDisabled()
  })

  test("should keep the hidden input enabled when read-only", async ({ controls }) => {
    await controls.bool("readOnly")
    await I.dontSeeHiddenInputIsDisabled()
  })

  test("should not open the picker through the hidden input when read-only", async ({ page, controls }) => {
    await controls.bool("readOnly")

    const tracker = trackFileChooserEvents(page)
    await hiddenInput(page).evaluate((input: HTMLInputElement) => input.click())
    await waitForNextFrame(page)

    expect(tracker.count).toBe(0)
  })

  test("should not reopen file picker after ESC key", async ({ page }) => {
    await page.click("main")
    await I.pressKey("Tab")

    const tracker = trackFileChooserEvents(page)
    const chooser = page.waitForEvent("filechooser")
    await I.focusTrigger()
    await I.pressKey("Enter")
    const fileChooser = await chooser
    expect(fileChooser).toBeDefined()
    expect(tracker.count).toBe(1)

    await I.pressKey("Escape")
    await waitForNextFrame(page)

    expect(tracker.count).toBe(1)
  })

  test("should not open file picker twice when clicking trigger inside dropzone", async ({ page }) => {
    const tracker = trackFileChooserEvents(page)
    const fileChooser = await openFilePicker(page)
    expect(fileChooser).toBeDefined()

    await waitForNextFrame(page)

    expect(tracker.count).toBe(1)
  })
})

test.describe("file-upload / drag status", () => {
  test.beforeEach(async ({ page, ui }) => {
    I = new FileUploadModel({ page })
    await page.goto("/file-upload/basic")
    await ui.clickControls()
  })

  test("files of an accepted type are marked as acceptable", async ({ page, controls }) => {
    await controls.text("accept", "image/*")
    await dispatchDrag(page, "dragover", [{ name: "photo.png", type: "image/png" }])
    await I.seeDragStatus("accept")
  })

  test("a file of a type that accept rules out is marked as rejected", async ({ page, controls }) => {
    await controls.text("accept", "image/*")
    await dispatchDrag(page, "dragover", [{ name: "doc.pdf", type: "application/pdf" }])
    await I.seeDragStatus("reject")
  })

  test("a */* accept takes any file", async ({ page, controls }) => {
    await controls.text("accept", "*/*")
    await dispatchDrag(page, "dragover", [{ name: "doc.pdf", type: "application/pdf" }])
    await I.seeDragStatus("accept")
    await uploadFiles(page, [{ name: "doc.pdf", type: "application/pdf" }])
    await I.seeItem("doc.pdf")
  })

  test("more than one file without multiple is marked as rejected", async ({ page }) => {
    await dispatchDrag(page, "dragover", [
      { name: "a.txt", type: "text/plain" },
      { name: "b.txt", type: "text/plain" },
    ])
    await I.seeDragStatus("reject")
  })

  test("dropping clears the status", async ({ page }) => {
    await uploadFileViaDragAndDrop(page, textFixture)
    await I.seeItem("text.txt")
    await I.seeDragStatus("none")
  })

  test("leaving the dropzone clears the status", async ({ page }) => {
    await dispatchDrag(page, "dragover")
    await I.seeDragStatus("accept")
    await dispatchDrag(page, "dragleave")
    await I.seeDragStatus("none")
  })
})

test.describe("file-upload / form events", () => {
  let I: FileUploadModel

  test.beforeEach(async ({ page }) => {
    I = new FileUploadModel({ page })
    await page.goto("/file-upload/form")
    await trackBubbledChanges(page)
  })

  test("removing a file fires change", async ({ page }) => {
    await I.clickItemRemoveTrigger()
    await seeBubbledChanges(page, [[]])
  })
})

test.describe("file-upload / react hook form", () => {
  let I: FileUploadModel

  test.beforeEach(async ({ page }) => {
    I = new FileUploadModel({ page })
    await page.goto("/file-upload/react-hook-form")
  })

  test("the form sees picked and removed files", async ({ page, ui }) => {
    await uploadFiles(page, ["notes.txt"])
    await ui.clickButton("Submit")
    await ui.dontSee("This is required")

    await I.clickItemRemoveTrigger()
    await ui.clickButton("Submit")
    await ui.see("This is required")
  })
})
