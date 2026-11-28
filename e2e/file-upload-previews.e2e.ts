import { expect, test } from "./_test"
import { FileUploadModel } from "./models/file-upload.model"

let I: FileUploadModel

test.describe("file-upload / previews", () => {
  test.beforeEach(async ({ page }) => {
    I = new FileUploadModel(page)
    await I.goto("previews")
  })

  test("an image shows a preview named after its file", async () => {
    await I.uploadFiles([{ name: "photo.png", type: "image/png" }])

    const image = I.getAcceptedItems().getByRole("img")
    await expect(image).toHaveAccessibleName("preview of photo.png")
    await expect(image).toHaveAttribute("src", /^blob:/)
  })
})
