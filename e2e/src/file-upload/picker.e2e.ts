import { FileUploadModel } from "@zag-js/testing/playwright"
import { expect, test } from "../../_test"
import { seeHiddenInputAttribute, uploadFiles } from "./_files"

let I: FileUploadModel

test.describe("file-upload / picker", () => {
  test.beforeEach(async ({ page }) => {
    I = new FileUploadModel({ page })
    await page.goto("/file-upload/basic")
  })

  test("the input carries accept, capture, multiple and directory", async ({ page, controls }) => {
    await seeHiddenInputAttribute(page, "multiple", null)
    await seeHiddenInputAttribute(page, "capture", null)
    await seeHiddenInputAttribute(page, "webkitdirectory", null)

    await controls.text("accept", "image/*")
    await controls.select("capture", "environment")
    await controls.bool("multiple")

    await seeHiddenInputAttribute(page, "accept", "image/*")
    await seeHiddenInputAttribute(page, "capture", "environment")
    await seeHiddenInputAttribute(page, "multiple", "")
  })

  test("a folder picker allows several files", async ({ page, controls }) => {
    await controls.bool("directory")

    await seeHiddenInputAttribute(page, "webkitdirectory", "")
    await seeHiddenInputAttribute(page, "multiple", "")
  })

  test("the input stays out of the tab order and the accessibility tree", async ({ page }) => {
    await seeHiddenInputAttribute(page, "tabindex", "-1")
    await seeHiddenInputAttribute(page, "aria-hidden", "true")
  })

  test("with multiple, chosen files join the list in order", async ({ page, controls }) => {
    await controls.bool("multiple")
    await uploadFiles(page, ["a.txt", "b.txt"])
    await uploadFiles(page, ["c.txt"])

    await I.seeItems(["a.txt", "b.txt", "c.txt"])
  })

  test("a remove trigger is named after its file", async ({ page }) => {
    await uploadFiles(page, ["a.txt"])
    await expect(page.locator("[data-file-upload-item-remove-trigger]").first()).toHaveAccessibleName("Remove a.txt")
  })
})

test.describe("file-upload / upload button", () => {
  test.beforeEach(async ({ page }) => {
    I = new FileUploadModel({ page })
    await page.goto("/file-upload/upload-button")
  })

  test("a trigger alone opens the picker and shows the chosen file", async ({ page }) => {
    const fileName = page.getByTestId("file-name")
    await expect(fileName).toHaveText("No file chosen")

    await uploadFiles(page, ["resume.pdf"])

    await expect(fileName).toHaveText("resume.pdf")
  })
})
