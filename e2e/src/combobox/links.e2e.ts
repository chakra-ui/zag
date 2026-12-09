import { ComboboxModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"

async function waitForNewPage(page: Page, action: () => Promise<unknown>) {
  const [newPage] = await Promise.all([page.context().waitForEvent("page"), action()])
  return newPage
}

/** The selection details the example prints */
async function seeSelection(page: Page, expected: Record<string, unknown>) {
  const read = async () => JSON.parse((await page.getByTestId("selection").textContent()) ?? "null")
  await expect.poll(read).toMatchObject(expected)
}

let I: ComboboxModel

test.describe("combobox / links", () => {
  const modKey = process.platform === "darwin" ? "metaKey" : "ctrlKey"
  const modifier = process.platform === "darwin" ? "Meta" : "Control"

  test.beforeEach(async ({ page }) => {
    I = new ComboboxModel({ page })
    await page.goto("/combobox/links")
    await I.focusInput()
    await I.pressKey("ArrowDown")
    await I.seeHighlightedItem()
  })

  test("the input controls a listbox containing the highlighted link", async ({ page }) => {
    test.skip(!!process.env.FRAMEWORK && process.env.FRAMEWORK !== "react", "React example")

    const input = page.getByRole("combobox", { name: "Go to page" })
    const listbox = page.getByRole("listbox", { name: "Go to page" })
    await expect(listbox).toBeVisible()
    await expect(listbox).toHaveAttribute("id", /.+/)
    expect((await input.getAttribute("aria-controls"))?.split(/\s+/)).toContain(await listbox.getAttribute("id"))
    await expect(listbox.getByRole("option", { name: "Basic" })).toHaveAttribute("data-highlighted", "")
    await I.seeHighlightedItemIsActiveDescendant()
  })

  test("modifier + Enter opens the highlighted link in a new tab", async ({ page }) => {
    const newPage = await waitForNewPage(page, () => I.pressKey("ControlOrMeta+Enter"))

    await expect(newPage).toHaveURL(/\/combobox\/basic$/)
    await expect(page).toHaveURL(/\/combobox\/links$/)
    await seeSelection(page, { itemValue: "/combobox/basic", modifiers: { [modKey]: true, shiftKey: false } })
  })

  test("modifier + click opens the link in a new tab and reports the selection", async ({ page }) => {
    const newPage = await waitForNewPage(page, () => I.clickItem("Basic", { modifiers: [modifier] }))

    await expect(newPage).toHaveURL(/\/combobox\/basic$/)
    await expect(page).toHaveURL(/\/combobox\/links$/)
    await seeSelection(page, { itemValue: "/combobox/basic", modifiers: { [modKey]: true } })
  })

  test("shift + Enter opens the highlighted link in a new window", async ({ page }) => {
    const newPage = await waitForNewPage(page, () => I.pressKey("Shift+Enter"))

    await expect(newPage).toHaveURL(/\/combobox\/basic$/)
    await expect(page).toHaveURL(/\/combobox\/links$/)
    await seeSelection(page, { itemValue: "/combobox/basic", modifiers: { shiftKey: true } })
  })
})
