import { MenubarModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../_test"
import { hideElement } from "../_utils"

async function seeMenubarRoles(page: Page) {
  await expect(page.getByRole("menubar")).toHaveAttribute("aria-orientation", "horizontal")
  await expect(page.getByRole("menuitem", { name: "File" })).toHaveAttribute("aria-haspopup", "menu")
}

let I: MenubarModel

test.describe("menubar", () => {
  test.beforeEach(async ({ page }) => {
    I = new MenubarModel({ page })
    await page.goto("/menubar/basic")
  })

  test("should have no accessibility violation", async () => {
    await I.checkAccessibility()
  })

  test("has correct aria roles", async ({ page }) => {
    await seeMenubarRoles(page)
  })

  test("roving tabindex: only the first trigger is tabbable initially", async () => {
    await I.seeTriggerIsTabbable("File")
    await I.dontSeeTriggerIsTabbable("Edit")
    await I.dontSeeTriggerIsTabbable("View")
  })

  test("arrow keys skip a trigger the page hides", async ({ page }) => {
    await hideElement(page.getByRole("menuitem", { name: "Edit" }))
    await I.focusTrigger("File")
    await I.pressKey("ArrowRight")
    await I.seeTriggerIsFocused("View")
  })

  test("arrow keys move focus and roving tabindex between triggers", async () => {
    await I.focusTrigger("File")
    await I.pressKey("ArrowRight")
    await I.seeTriggerIsFocused("Edit")
    await I.seeTriggerIsTabbable("Edit")
    await I.dontSeeTriggerIsTabbable("File")

    await I.pressKey("ArrowRight")
    await I.seeTriggerIsFocused("View")

    await I.pressKey("ArrowLeft")
    await I.seeTriggerIsFocused("Edit")
  })

  test("arrow navigation loops at the ends", async () => {
    await I.focusTrigger("File")
    await I.pressKey("ArrowLeft")
    await I.seeTriggerIsFocused("View")
    await I.pressKey("ArrowRight")
    await I.seeTriggerIsFocused("File")
  })

  test("Home/End jump to first/last trigger", async () => {
    await I.focusTrigger("Edit")
    await I.pressKey("End")
    await I.seeTriggerIsFocused("View")
    await I.pressKey("Home")
    await I.seeTriggerIsFocused("File")
  })

  test("typeahead jumps focus to the matching trigger", async ({ page }) => {
    await I.focusTrigger("File")
    await I.pressKey("v")
    await I.seeTriggerIsFocused("View")
    // wait for the typeahead buffer to reset before the next match
    await page.waitForTimeout(500)
    await I.pressKey("e")
    await I.seeTriggerIsFocused("Edit")
  })

  test("clicking a trigger opens its menu and sets hasOpenMenu", async () => {
    await I.clickTrigger("File")
    await I.seeContent("File")
    await I.seeHasOpenMenu()
  })

  test("ArrowDown on a focused trigger opens the menu", async () => {
    await I.focusTrigger("Edit")
    await I.pressKey("ArrowDown")
    await I.seeContent("Edit")
    await I.seeHasOpenMenu()
  })

  test("Escape closes the menu and restores focus to the trigger", async () => {
    await I.clickTrigger("File")
    await I.seeContentIsFocused("File")
    await I.pressKey("Escape")
    await I.dontSeeContent("File")
    await I.dontSeeHasOpenMenu()
    await I.seeTriggerIsFocused("File")
  })

  test("hovering a sibling trigger switches the open menu", async () => {
    await I.clickTrigger("File")
    await I.seeContent("File")
    await I.hoverTrigger("Edit")
    await I.dontSeeContent("File")
    await I.seeContent("Edit")
    await I.seeHasOpenMenu()
  })

  test("ArrowRight switches to the next menu while one is open", async () => {
    await I.clickTrigger("File")
    await I.seeContentIsFocused("File")
    await I.pressKey("ArrowRight")
    await I.dontSeeContent("File")
    await I.seeContent("Edit")
    await I.seeHasOpenMenu()
  })

  test("ArrowLeft switches to the previous menu while one is open", async () => {
    await I.clickTrigger("Edit")
    await I.seeContentIsFocused("Edit")
    await I.pressKey("ArrowLeft")
    await I.dontSeeContent("Edit")
    await I.seeContent("File")
    await I.seeHasOpenMenu()
  })

  test("can arrow-switch across multiple menus consecutively", async () => {
    await I.clickTrigger("File")
    await I.seeContentIsFocused("File")
    await I.pressKey("ArrowRight")
    await I.seeContentIsFocused("Edit")
    await I.pressKey("ArrowRight")
    await I.seeContentIsFocused("View")
    await I.dontSeeContent("Edit")
    await I.pressKey("ArrowRight")
    await I.seeContent("File")
  })

  test("a disabled menubar disables all its triggers", async ({ page }) => {
    await page.goto("/menubar/basic?disabled=true")
    await I.seeIsDisabled()
    await I.seeTriggerIsDisabled("File")
    await I.seeTriggerIsDisabled("Edit")
    await I.seeTriggerIsDisabled("View")
  })

  test.describe("nested submenu", () => {
    test.beforeEach(async ({ page }) => {
      await page.goto("/menubar/nested")
    })

    test("ArrowRight on a submenu trigger opens the submenu instead of switching menus", async () => {
      await I.clickTrigger("Edit")
      await I.seeContentIsFocused("Edit")
      // last item is the "Find" submenu trigger
      await I.pressKey("ArrowUp")
      await I.seeItemIsHighlighted("Find", { menu: "Edit" })
      await I.pressKey("ArrowRight")
      await I.seeContent(["Edit", "Find"])
      await I.seeContent("Edit")
      await I.dontSeeContent("View")
    })

    test("ArrowLeft inside the submenu closes it back to the parent menu", async () => {
      await I.clickTrigger("Edit")
      await I.seeContentIsFocused("Edit")
      await I.pressKey("ArrowUp")
      await I.pressKey("ArrowRight")
      await I.seeContentIsFocused(["Edit", "Find"])
      await I.pressKey("ArrowLeft")
      await I.dontSeeContent(["Edit", "Find"])
      await I.seeContent("Edit")
      await I.dontSeeContent("File")
    })

    test("ArrowRight on a regular item still switches to the next menu", async () => {
      await I.clickTrigger("Edit")
      await I.seeContentIsFocused("Edit")
      await I.pressKey("Home")
      await I.seeItemIsHighlighted("Undo", { menu: "Edit" })
      await I.pressKey("ArrowRight")
      await I.dontSeeContent("Edit")
      await I.seeContent("View")
    })

    test("ArrowRight on a leaf item inside the submenu closes the chain and switches to the next menu", async () => {
      await I.clickTrigger("Edit")
      await I.seeContentIsFocused("Edit")
      await I.pressKey("ArrowUp")
      await I.pressKey("ArrowRight")
      await I.seeContentIsFocused(["Edit", "Find"])
      await I.seeItemIsHighlighted("Find...", { menu: ["Edit", "Find"] })
      // leaf item -> closes the submenu and parent, opens the next menubar menu
      await I.pressKey("ArrowRight")
      await I.dontSeeContent(["Edit", "Find"])
      await I.dontSeeContent("Edit")
      await I.seeContent("View")
    })
  })

  test.describe("vertical orientation", () => {
    test.beforeEach(async ({ page }) => {
      await page.goto("/menubar/vertical")
    })

    test("Up/Down move focus between triggers without opening", async () => {
      await I.focusTrigger("File")
      await I.pressKey("ArrowDown")
      await I.seeTriggerIsFocused("Edit")
      await I.dontSeeContent("Edit")
      await I.pressKey("ArrowUp")
      await I.seeTriggerIsFocused("File")
    })

    test("ArrowRight opens the focused menu (fly-out)", async () => {
      await I.focusTrigger("Edit")
      await I.pressKey("ArrowRight")
      await I.seeContent("Edit")
    })

    test("ArrowLeft closes the menu back to its trigger", async () => {
      await I.focusTrigger("Edit")
      await I.pressKey("ArrowRight")
      await I.seeContentIsFocused("Edit")
      await I.pressKey("ArrowLeft")
      await I.dontSeeContent("Edit")
      await I.seeTriggerIsFocused("Edit")
    })

    test("switching siblings: close to trigger, step down, reopen", async () => {
      await I.focusTrigger("Edit")
      await I.pressKey("ArrowRight")
      await I.seeContentIsFocused("Edit")
      await I.pressKey("ArrowLeft")
      await I.seeTriggerIsFocused("Edit")
      await I.pressKey("ArrowDown")
      await I.seeTriggerIsFocused("View")
      await I.pressKey("ArrowRight")
      await I.seeContent("View")
      await I.dontSeeContent("Edit")
    })
  })
})
