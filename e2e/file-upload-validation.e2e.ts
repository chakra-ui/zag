import { test } from "./_test"
import { FileUploadModel } from "./models/file-upload.model"

let I: FileUploadModel

test.describe("file-upload / validation", () => {
  test.beforeEach(async ({ page }) => {
    I = new FileUploadModel(page)
    await I.goto("validation")
  })

  test("a custom check rejects a file with its own reason", async () => {
    await I.uploadFiles([{ name: "a.txt", size: 1 }])
    await I.uploadFiles([{ name: "a.txt", size: 2 }])

    await I.seeItems(["a.txt"])
    await I.seeRejections(["a.txt: DUPLICATE_NAME"])
  })
})
