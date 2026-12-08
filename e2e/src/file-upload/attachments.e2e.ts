import { FileUploadModel } from "@zag-js/testing/playwright"
import { test, type Page } from "../../_test"
import { dispatchDrag, pasteFiles, pasteText, uploadFiles } from "./_files"

let I: FileUploadModel

test.describe("file-upload / attachments", () => {
  test.beforeEach(async ({ page }) => {
    I = new FileUploadModel({ page })
    await page.goto("/file-upload/attachments")
  })

  const message = (page: Page) => page.getByRole("textbox", { name: "Message" })

  test("pasting files into the message attaches them", async ({ page }) => {
    await pasteFiles(message(page), [{ name: "notes.txt" }])
    await I.seeItems(["notes.txt"])
  })

  test("pasting text into the message is left alone", async ({ page }) => {
    await pasteText(message(page), "hello")
    await I.seeItems([])
  })

  test("the drag state holds while the drag crosses the drop zone's children", async ({ page }) => {
    await dispatchDrag(page, "dragover")
    await I.seeIsDragging()

    await page
      .locator("[data-file-upload-dropzone]")
      .first()
      .evaluate((el) => {
        const child = el.querySelector("textarea")
        el.dispatchEvent(new DragEvent("dragleave", { relatedTarget: child, bubbles: true }))
      })

    await I.seeIsDragging()
  })

  test("the trigger inside the drop zone attaches files", async ({ page }) => {
    await uploadFiles(page, ["a.txt", "b.txt"])
    await I.seeItems(["a.txt", "b.txt"])
  })
})
