import { test } from "./_test"
import { FileUploadModel } from "./models/file-upload.model"

let I: FileUploadModel

test.describe("file-upload / attachments", () => {
  test.beforeEach(async ({ page }) => {
    I = new FileUploadModel(page)
    await I.goto("attachments")
  })

  const message = () => I.page.getByRole("textbox", { name: "Message" })

  test("pasting files into the message attaches them", async () => {
    await I.pasteFiles(message(), [{ name: "notes.txt" }])
    await I.seeItems(["notes.txt"])
  })

  test("pasting text into the message is left alone", async () => {
    await I.pasteText(message(), "hello")
    await I.seeItems([])
  })

  test("the drag state holds while the drag crosses the drop zone's children", async () => {
    await I.dispatchDrag("dragover")
    await I.seeDragging()

    await I.getDropzone().evaluate((el) => {
      const child = el.querySelector("textarea")
      el.dispatchEvent(new DragEvent("dragleave", { relatedTarget: child, bubbles: true }))
    })

    await I.seeDragging()
  })

  test("the trigger inside the drop zone attaches files", async () => {
    await I.uploadFiles(["a.txt", "b.txt"])
    await I.seeItems(["a.txt", "b.txt"])
  })
})
