import { expect, test, type Page } from "../../_test"

const button = (page: Page, name: string) => page.getByRole("button", { name })

test.describe("clipboard / code-blocks", () => {
  test.beforeEach(async ({ page }) => {
    await page.context().grantPermissions(["clipboard-read", "clipboard-write"])
    await page.goto("/clipboard/code-blocks")
  })

  test("each button copies its own code", async ({ page, ui }) => {
    await ui.clickButton("Copy Install snippet")
    await expect(button(page, "Copied! Install snippet")).toBeVisible()
    await ui.seeClipboardText("pnpm add @zag-js/clipboard")

    await ui.clickButton("Copy Import snippet")
    await expect(button(page, "Copied! Import snippet")).toBeVisible()
    await expect(button(page, "Copy Install snippet")).toBeVisible()
    await ui.seeClipboardText('import * as clipboard from "@zag-js/clipboard"')
  })

  test("keeps line breaks", async ({ ui }) => {
    await ui.clickButton("Copy Usage snippet")
    await ui.seeClipboardText(
      "const service = useMachine(clipboard.machine, { id: useId() })\nconst api = clipboard.connect(service, normalizeProps)",
    )
  })
})
