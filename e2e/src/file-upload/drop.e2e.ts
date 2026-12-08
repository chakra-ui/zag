import { FileUploadModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"
import { dispatchDrag, dragText, dropFiles, seeFileDropPrevented, uploadFiles } from "./_files"

let I: FileUploadModel

test.describe("file-upload / drop", () => {
  test.beforeEach(async ({ page }) => {
    I = new FileUploadModel({ page })
    await page.goto("/file-upload/basic")
  })

  test("a dropped file is added", async ({ page }) => {
    await dropFiles(page, [{ name: "a.txt" }])
    await I.seeItems(["a.txt"])
  })

  test("without multiple, the first of several dropped files is kept", async ({ page }) => {
    await dropFiles(page, [{ name: "a.txt" }, { name: "b.txt" }])
    await I.seeItems(["a.txt"])
  })

  test("without multiple, a dropped file replaces the one there", async ({ page }) => {
    await dropFiles(page, [{ name: "a.txt" }])
    await dropFiles(page, [{ name: "b.txt" }])
    await I.seeItems(["b.txt"])
  })

  test("with multiple, dropped files join the ones chosen before", async ({ page, controls }) => {
    await controls.bool("multiple")
    await uploadFiles(page, ["a.txt"])
    await dropFiles(page, [{ name: "b.txt" }, { name: "c.txt" }])
    await I.seeItems(["a.txt", "b.txt", "c.txt"])
  })

  test("a disabled file upload takes no drops", async ({ page, controls }) => {
    await controls.bool("disabled")
    await dropFiles(page, [{ name: "a.txt" }])
    await I.seeItems([])
    await I.dontSeeIsDragging()
  })

  test("a drag that started in the page is ignored, even with files", async ({ page }) => {
    const pageDrag = (type: "dragstart" | "dragend") =>
      page.locator("main").evaluate((el, type) => el.dispatchEvent(new DragEvent(type, { bubbles: true })), type)

    await pageDrag("dragstart")
    await dispatchDrag(page, "dragover")
    await I.dontSeeIsDragging()

    await pageDrag("dragend")
    await dispatchDrag(page, "dragover")
    await I.seeIsDragging()
  })

  test("a file dropped outside the drop zone is ignored, so the browser doesn't open it", async ({ page }) => {
    await seeFileDropPrevented(page.locator("[data-file-upload-trigger]"))
    await I.seeItems([])
  })

  test("with pageDropBehavior allow, a file dropped outside the drop zone is left to the browser", async ({
    page,
    controls,
  }) => {
    await controls.select("pageDropBehavior", "allow")
    await seeFileDropPrevented(page.locator("[data-file-upload-trigger]"), false)
  })

  test("text dragged over the drop zone is ignored", async ({ page }) => {
    await dragText(page)
    await I.dontSeeIsDragging()
  })
})

test.describe("file-upload / drop rejections", () => {
  test.beforeEach(async ({ page }) => {
    I = new FileUploadModel({ page })
    await page.goto("/file-upload/with-rejections")
  })

  test("rejected files are reported with their reason", async ({ page }) => {
    await dropFiles(page, [
      { name: "photo.png", type: "image/png" },
      { name: "archive.zip", type: "application/zip" },
      { name: "huge.pdf", type: "application/pdf", size: 6_000_000 },
    ])

    await I.seeItems(["photo.png"])
    await I.seeRejections(["archive.zip: FILE_INVALID_TYPE", "huge.pdf: FILE_TOO_LARGE"])
  })

  test("the first files up to maxFiles are accepted and the rest rejected", async ({ page }) => {
    await dropFiles(page, [{ name: "a.txt" }, { name: "b.txt" }, { name: "c.txt" }])

    await I.seeItems(["a.txt", "b.txt"])
    await I.seeRejections(["c.txt: TOO_MANY_FILES"])
  })

  test("maxFiles counts the files already in the list", async ({ page }) => {
    await dropFiles(page, [{ name: "a.txt" }])
    await dropFiles(page, [{ name: "b.txt" }, { name: "c.txt" }])

    await I.seeItems(["a.txt", "b.txt"])
    await I.seeRejections(["c.txt: TOO_MANY_FILES"])
  })

  test("a file already in the list is rejected", async ({ page }) => {
    await dropFiles(page, [{ name: "a.txt" }])
    await dropFiles(page, [{ name: "a.txt" }])

    await I.seeItems(["a.txt"])
    await I.seeRejections(["a.txt: FILE_EXISTS"])
  })
})
