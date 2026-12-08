import { FileUploadModel } from "@zag-js/testing/playwright"
import { expect, test } from "../../_test"
import { openFilePicker } from "./_files"

let I: FileUploadModel

const png = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==",
  "base64",
)

test.describe("file-upload / transform", () => {
  test.beforeEach(async ({ page }) => {
    I = new FileUploadModel({ page })
    await page.goto("/file-upload/transform")
  })

  test("a transformed image is added", async ({ page }) => {
    const chooser = await openFilePicker(page)
    await chooser.setFiles([{ name: "photo.png", mimeType: "image/png", buffer: png }])

    await I.seeItems(["photo.png"])
    await expect(page.getByTestId("transform-error")).toBeHidden()
  })

  test("a failed transform rejects the files and shows the error", async ({ page }) => {
    const chooser = await openFilePicker(page)
    // over the example's 200 KB target, so it has to decode the image, and can't
    await chooser.setFiles([{ name: "broken.png", mimeType: "image/png", buffer: Buffer.alloc(300_000, 7) }])

    await I.seeRejections(["broken.png: TRANSFORM_FAILED"])
    await I.seeItems([])
    await expect(page.getByTestId("transform-error")).toBeVisible()
  })
})
