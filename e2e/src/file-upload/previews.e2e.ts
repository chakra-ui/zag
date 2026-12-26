import { expect, test } from "../../_test"
import { uploadFiles } from "./_files"

test.describe("file-upload / previews", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/file-upload/previews")
  })

  test("an image shows a preview named after its file", async ({ page }) => {
    await uploadFiles(page, [{ name: "photo.png", type: "image/png" }])

    const image = page.locator('[data-file-upload-item][data-type="accepted"]').getByRole("img")
    await expect(image).toHaveAccessibleName("preview of photo.png")
    await expect(image).toHaveAttribute("src", /^blob:/)
  })
})
