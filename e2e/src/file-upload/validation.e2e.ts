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
