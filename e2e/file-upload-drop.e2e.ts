import { test } from "./_test"
import { FileUploadModel } from "./models/file-upload.model"

let I: FileUploadModel

test.describe("file-upload / drop", () => {
  test.beforeEach(async ({ page }) => {
    I = new FileUploadModel(page)
    await I.goto()
  })

  test("a dropped file is added", async () => {
    await I.dropFiles([{ name: "a.txt" }])
    await I.seeItems(["a.txt"])
  })

  test("without multiple, the first of several dropped files is kept", async () => {
    await I.dropFiles([{ name: "a.txt" }, { name: "b.txt" }])
    await I.seeItems(["a.txt"])
  })

  test("without multiple, a dropped file replaces the one there", async () => {
    await I.dropFiles([{ name: "a.txt" }])
    await I.dropFiles([{ name: "b.txt" }])
    await I.seeItems(["b.txt"])
  })

  test("with multiple, dropped files join the ones chosen before", async () => {
    await I.controls.bool("multiple")
    await I.uploadFiles(["a.txt"])
    await I.dropFiles([{ name: "b.txt" }, { name: "c.txt" }])
    await I.seeItems(["a.txt", "b.txt", "c.txt"])
  })

  test("a disabled file upload takes no drops", async () => {
    await I.controls.bool("disabled")
    await I.dropFiles([{ name: "a.txt" }])
    await I.seeItems([])
    await I.seeDragging(false)
  })

  test("a drag that started in the page is ignored, even with files", async () => {
    const pageDrag = (type: "dragstart" | "dragend") =>
      I.page.locator("main").evaluate((el, type) => el.dispatchEvent(new DragEvent(type, { bubbles: true })), type)

    await pageDrag("dragstart")
    await I.dispatchDrag("dragover")
    await I.seeDragging(false)

    await pageDrag("dragend")
    await I.dispatchDrag("dragover")
    await I.seeDragging()
  })

  test("a file dropped outside the drop zone is ignored, so the browser doesn't open it", async () => {
    await I.seeFileDropPrevented(I.getTrigger())
    await I.seeItems([])
  })

  test("with documentDropBehavior allow, a file dropped outside the drop zone is left to the browser", async () => {
    await I.controls.select("documentDropBehavior", "allow")
    await I.seeFileDropPrevented(I.getTrigger(), false)
  })

  test("text dragged over the drop zone is ignored", async () => {
    await I.dragText()
    await I.seeDragging(false)
  })
})

test.describe("file-upload / drop rejections", () => {
  test.beforeEach(async ({ page }) => {
    I = new FileUploadModel(page)
    await I.goto("with-rejections")
  })

  test("rejected files are reported with their reason", async () => {
    await I.dropFiles([
      { name: "photo.png", type: "image/png" },
      { name: "archive.zip", type: "application/zip" },
      { name: "huge.pdf", type: "application/pdf", size: 6_000_000 },
    ])

    await I.seeItems(["photo.png"])
    await I.seeRejections(["archive.zip: FILE_INVALID_TYPE", "huge.pdf: FILE_TOO_LARGE"])
  })

  test("the first files up to maxFiles are accepted and the rest rejected", async () => {
    await I.dropFiles([{ name: "a.txt" }, { name: "b.txt" }, { name: "c.txt" }])

    await I.seeItems(["a.txt", "b.txt"])
    await I.seeRejections(["c.txt: TOO_MANY_FILES"])
  })

  test("maxFiles counts the files already in the list", async () => {
    await I.dropFiles([{ name: "a.txt" }])
    await I.dropFiles([{ name: "b.txt" }, { name: "c.txt" }])

    await I.seeItems(["a.txt", "b.txt"])
    await I.seeRejections(["c.txt: TOO_MANY_FILES"])
  })

  test("a file already in the list is rejected", async () => {
    await I.dropFiles([{ name: "a.txt" }])
    await I.dropFiles([{ name: "a.txt" }])

    await I.seeItems(["a.txt"])
    await I.seeRejections(["a.txt: FILE_EXISTS"])
  })
})
