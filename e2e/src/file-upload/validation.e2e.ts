import { FileUploadModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"
import { uploadFiles } from "./_files"

let I: FileUploadModel

test.describe("file-upload / validation", () => {
  test.beforeEach(async ({ page }) => {
    I = new FileUploadModel({ page })
    await page.goto("/file-upload/validation")
  })

  test("a custom check rejects a file with its own reason", async ({ page }) => {
    await uploadFiles(page, [{ name: "a.txt", size: 1 }])
    await uploadFiles(page, [{ name: "a.txt", size: 2 }])

    await I.seeItems(["a.txt"])
    await I.seeRejections(["a.txt: DUPLICATE_NAME"])
  })
})

test.describe("file-upload / accept list", () => {
  test.beforeEach(async ({ page }) => {
    I = new FileUploadModel({ page })
    await page.goto("/file-upload/with-rejections")
  })

  test("only files that match a wildcard type are accepted", async ({ page }) => {
    await uploadFiles(page, [
      { name: "a.woff2", type: "font/woff2" },
      { name: "b.pdf", type: "application/pdf" },
    ])
    await I.seeItems(["a.woff2"])
    await I.seeRejections(["b.pdf: FILE_INVALID_TYPE"])
  })
})
