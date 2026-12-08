import { FileUploadModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"
import { dragFileOverPage, dropFileFromDesktop, dropFiles, uploadFiles } from "./_files"

let I: FileUploadModel

test.describe("file-upload / page-wide drop", () => {
  test.beforeEach(async ({ page }) => {
    // Two uploads on the page; the page-wide one holds the test-id input
    I = new FileUploadModel({ page, testId: "input" })
    await page.goto("/file-upload/page-drop")
  })

  const content = (page: Page) => page.getByText("Drop files anywhere on this page.")

  test("the drop zone is hidden from assistive tech", async ({ page }) => {
    await expect(page.locator("[data-file-upload-dropzone]").first()).toHaveAttribute("aria-hidden", "true")
  })

  test("a file dragged over the page's content shows the overlay", async ({ page }) => {
    await dragFileOverPage(content(page), "dragenter")
    await expect(page.locator("[data-file-upload-dropzone]").first()).toHaveAttribute("data-dragging", "")

    await dragFileOverPage(content(page), "dragleave")
    await expect(page.locator("[data-file-upload-dropzone]").first()).not.toHaveAttribute("data-dragging")
  })

  test("a file dropped on the page's content is added", async ({ page }) => {
    await dropFiles(page, [{ name: "a.txt" }], content(page))
    await I.seeItems(["a.txt"])
    await expect(page.locator("[data-file-upload-dropzone]").first()).not.toHaveAttribute("data-dragging")
  })

  test("a file dragged from the desktop onto the page is added", async ({ page }) => {
    await dropFileFromDesktop(page, content(page))
    await I.seeItems(["text.txt"])
    await expect(page.locator("[data-file-upload-dropzone]").first()).not.toHaveAttribute("data-dragging")
  })

  test("a drop on another upload's dropzone stays with it", async ({ page }) => {
    const avatar = page.getByText("Drop an avatar here")
    await dropFileFromDesktop(page, avatar)
    await expect(page.getByText("text.txt")).toHaveCount(1)
    await I.seeItems([])
  })

  test("a drag that started in the page is ignored", async ({ page }) => {
    await page.locator("main").evaluate((el) => el.dispatchEvent(new DragEvent("dragstart", { bubbles: true })))
    await dragFileOverPage(content(page), "dragenter")
    await expect(page.locator("[data-file-upload-dropzone]").first()).not.toHaveAttribute("data-dragging")
  })

  test("the trigger still opens the picker", async ({ page }) => {
    await uploadFiles(page, ["a.txt", "b.txt"])
    await I.seeItems(["a.txt", "b.txt"])
  })
})
