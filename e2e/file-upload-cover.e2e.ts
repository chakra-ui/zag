import { expect, test } from "./_test"
import { FileUploadModel } from "./models/file-upload.model"

let I: FileUploadModel

test.describe("file-upload / page-wide drop", () => {
  test.beforeEach(async ({ page }) => {
    I = new FileUploadModel(page)
    await I.goto("cover")
  })

  const content = () => I.page.getByText("Drop files anywhere on this page.")

  test("the drop zone is hidden from assistive tech", async () => {
    await expect(I.getDropzone()).toHaveAttribute("aria-hidden", "true")
  })

  test("a file dragged over the page's content shows the overlay", async () => {
    await I.dragFileOverPage(content(), "dragenter")
    await expect(I.getDropzone()).toHaveAttribute("data-dragging", "")

    await I.dragFileOverPage(content(), "dragleave")
    await expect(I.getDropzone()).not.toHaveAttribute("data-dragging")
  })

  test("a file dropped on the page's content is added", async () => {
    await I.dropFiles([{ name: "a.txt" }], content())
    await I.seeItems(["a.txt"])
    await expect(I.getDropzone()).not.toHaveAttribute("data-dragging")
  })

  test("a drag that started in the page is ignored", async () => {
    await I.page.locator("main").evaluate((el) => el.dispatchEvent(new DragEvent("dragstart", { bubbles: true })))
    await I.dragFileOverPage(content(), "dragenter")
    await expect(I.getDropzone()).not.toHaveAttribute("data-dragging")
  })

  test("the trigger still opens the picker", async () => {
    await I.uploadFiles(["a.txt", "b.txt"])
    await I.seeItems(["a.txt", "b.txt"])
  })
})
