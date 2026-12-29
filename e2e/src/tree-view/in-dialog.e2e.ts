import { DialogModel, TreeViewModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: DialogModel
let tree: TreeViewModel

test.describe("tree view / in dialog", () => {
  test.beforeEach(async ({ page }) => {
    I = new DialogModel({ page })
    tree = new TreeViewModel({ locator: page.getByRole("dialog") })
    await page.goto("/tree-view/in-dialog")
    await I.clickTrigger()
  })

  test("Tab reaches the first node, and arrow keys move from there", async ({ page }) => {
    await page.getByRole("button", { name: "Select All" }).focus()

    await I.pressKey("Tab")
    await tree.seeNodeIsFocused("Furniture")

    await I.pressKey("ArrowDown")
    await tree.seeNodeIsFocused("Decor")
  })

  test("Enter opens a folder and leaves the dialog open", async () => {
    await tree.focusNode("Decor")
    await I.pressKey("Enter")

    await tree.seeNodeIsExpanded("Decor")
    await I.seeContent()
  })

  test("Escape from a node closes the dialog and drops the changes", async ({ ui }) => {
    await tree.clickNodeCheckbox("Decor")
    await tree.focusNode("Decor")
    await I.pressKey("Escape")

    await I.dontSeeContent()
    await I.seeTriggerIsFocused()
    await ui.see("Applied: none")

    await I.clickTrigger()
    await tree.dontSeeNodeIsChecked("Decor")
  })
})
