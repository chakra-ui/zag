import { expect, test, type Page } from "../../_test"
import { clickOutside, getFocusPosition, rect, testid } from "../../_utils"

const menu_1 = {
  trigger: testid("trigger"),
  menu: testid("menu"),
  sub_trigger: testid("more-tools"),
}

const menu_2 = {
  trigger: testid("more-tools"),
  menu: testid("more-tools-submenu"),
  sub_trigger: testid("open-nested"),
}

const menu_3 = {
  trigger: testid("open-nested"),
  menu: testid("open-nested-submenu"),
}

const seeTriggerFocusRing = async (page: Page, visible: boolean) => {
  await expect.poll(() => page.locator(menu_1.trigger).evaluate((el) => el.matches(":focus-visible"))).toBe(visible)
}

const expectToBeFocused = async (page: Page, id: string) => {
  return await expect(page.locator(id).first()).toHaveAttribute("data-highlighted", "")
}

const navigateToSubmenuTrigger = async (page: Page) => {
  await page.click(menu_1.trigger)
  await expect(page.locator(menu_1.menu)).toBeFocused()
  await page.keyboard.press("ArrowDown")
  await page.keyboard.press("ArrowDown")
  await page.keyboard.press("ArrowDown")
  await page.keyboard.press("ArrowDown")
}

async function expectSubmenuToBeFocused(page: Page) {
  await expect(page.locator(menu_2.menu)).toBeVisible()
  await expect(page.locator(menu_2.menu)).toBeFocused()
  await expectToBeFocused(page, menu_2.trigger)
}

async function expectAllMenusToBeClosed(page: Page) {
  // close all
  await expect(page.locator(menu_1.menu)).toBeHidden()
  await expect(page.locator(menu_2.menu)).toBeHidden()
  await expect(page.locator(menu_3.menu)).toBeHidden()

  // focus trigger
  await expect(page.locator(menu_1.trigger)).toBeFocused()
}

test.describe("nested menu / pointer", async () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/menu/nested")
  })

  test("should keep trigger highlighted when moving pointer toward submenu across sibling items", async ({ page }) => {
    await page.click(menu_1.trigger)
    await page.hover(menu_1.sub_trigger)
    await expect(page.locator(menu_2.menu)).toBeVisible()

    // Get bounding rects
    const triggerBox = await rect(page.locator(menu_1.sub_trigger))
    const submenuBox = await rect(page.locator(menu_2.menu))

    // Move diagonally from trigger toward submenu content.
    // This path crosses through "Export" (the item directly below the trigger).
    await page.mouse.move(triggerBox.maxX - 5, triggerBox.maxY - 2, { steps: 2 })
    await page.mouse.move(submenuBox.x + 20, submenuBox.midY, { steps: 10 })

    // Trigger should stay highlighted and submenu should remain open
    await expectToBeFocused(page, menu_1.sub_trigger)
    await expect(page.locator(menu_2.menu)).toBeVisible()
  })
})

test.describe("nested menu / keyboard navigation", async () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/menu/nested")
  })

  test("open submenu when moving focus to trigger", async ({ page }) => {
    await navigateToSubmenuTrigger(page)
    await expect(page.locator(menu_2.menu)).toBeHidden()
  })

  test("open submenu with space", async ({ page }) => {
    await navigateToSubmenuTrigger(page)
    await page.keyboard.press("Space")
    await page.waitForTimeout(1)
    await expectSubmenuToBeFocused(page)
  })

  test("open submenu with enter", async ({ page }) => {
    await navigateToSubmenuTrigger(page)
    await page.keyboard.press("Enter")
    await expectSubmenuToBeFocused(page)
  })

  test("open submenu with arrow right", async ({ page }) => {
    await navigateToSubmenuTrigger(page)
    await page.keyboard.press("ArrowRight")
    await expectSubmenuToBeFocused(page)
  })

  test("close submenu with arrow left", async ({ page }) => {
    await navigateToSubmenuTrigger(page)
    await page.keyboard.press("Enter", { delay: 20 })
    await page.keyboard.press("ArrowLeft")
    await expect(page.locator(menu_2.menu)).toBeHidden()
  })
})

test.describe("nested menu / keyboard typeahead", async () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/menu/nested")
  })

  test("parent menu", async ({ page }) => {
    await page.click(menu_1.trigger)
    await expect(page.locator(menu_1.menu)).toBeFocused()

    await page.keyboard.type("n")
    await expectToBeFocused(page, testid("new-file"))

    await page.keyboard.type("n")
    await expectToBeFocused(page, testid("new-tab"))

    await page.keyboard.type("new w")
    await expectToBeFocused(page, testid("new-win"))
  })

  test("nested menu", async ({ page }) => {
    await page.click(menu_1.trigger)
    await expect(page.locator(menu_1.menu)).toBeFocused()

    await page.keyboard.type("m")
    await expectToBeFocused(page, testid("more-tools"))

    // open submenu
    await page.keyboard.press("Enter")
    await expect(page.locator(menu_2.menu)).toBeFocused()

    await page.keyboard.type("s")
    await expectToBeFocused(page, testid("switch-win"))
  })
})

test.describe("nested menu / select item", async () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/menu/nested")
  })

  test("using keyboard", async ({ page }) => {
    await navigateToSubmenuTrigger(page)
    await page.keyboard.press("Enter", { delay: 10 })
    await expect(page.locator(menu_2.menu)).toBeFocused()

    // open menu 3
    await page.keyboard.press("ArrowDown")
    await page.keyboard.press("ArrowDown")
    await page.keyboard.press("ArrowDown")
    await page.keyboard.press("Enter", { delay: 10 })
    await expect(page.locator(menu_3.menu)).toBeFocused()

    // select first item in menu 3
    await page.keyboard.press("Enter", { delay: 10 })
    await expectAllMenusToBeClosed(page)
  })

  test("using pointer click", async ({ page }) => {
    await page.click(menu_1.trigger)
    await page.hover(menu_1.sub_trigger)
    await page.hover(menu_2.sub_trigger)

    await page.hover(testid("playground"))
    await page.click(testid("playground"))
    await expectAllMenusToBeClosed(page)
  })

  test("selecting with the pointer shows no focus ring on the trigger", async ({ page }) => {
    await page.click(menu_1.trigger)
    await page.hover(menu_1.sub_trigger)
    await page.hover(menu_2.sub_trigger)

    await page.hover(testid("playground"))
    await page.click(testid("playground"))
    await expectAllMenusToBeClosed(page)
    await expect(page.locator(menu_1.trigger)).toBeFocused()
    await seeTriggerFocusRing(page, false)
  })

  test("selecting with the keyboard shows the focus ring on the trigger", async ({ page }) => {
    await navigateToSubmenuTrigger(page)
    await page.keyboard.press("Enter", { delay: 10 })
    await expect(page.locator(menu_2.menu)).toBeFocused()

    await page.keyboard.press("Enter", { delay: 10 })
    await expectAllMenusToBeClosed(page)
    await expect(page.locator(menu_1.trigger)).toBeFocused()
    await seeTriggerFocusRing(page, true)
  })

  test("clicking outside or blur", async ({ page }) => {
    await page.click(menu_1.trigger)
    await page.hover(menu_2.trigger)
    await page.hover("body", { position: { x: 10, y: 10 } })
    await clickOutside(page)
    await expectAllMenusToBeClosed(page)
  })
})

test.describe("nested menu / tab", async () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/menu/nested")
  })

  test("tab from a submenu closes every menu and moves past the root trigger", async ({ page }) => {
    await navigateToSubmenuTrigger(page)
    await page.keyboard.press("Enter", { delay: 10 })
    await expect(page.locator(menu_2.menu)).toBeFocused()

    await page.keyboard.press("Tab")

    await expect(page.locator(menu_1.menu)).toBeHidden()
    await expect(page.locator(menu_2.menu)).toBeHidden()
    await expect
      .poll(() => getFocusPosition(page.locator(menu_1.trigger), { skip: "[data-menu-positioner]" }))
      .toBe("after")
  })
})

test.describe("nested menu / pointer movement", async () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/menu/nested")
  })

  test("should open submenu and not focus first item", async ({ page }) => {
    await page.click(menu_1.trigger)
    await page.hover(menu_1.sub_trigger)

    await expect(page.locator(menu_2.menu)).toBeVisible()
    await expect(page.locator(menu_2.menu)).toBeFocused()
    await expectToBeFocused(page, menu_2.trigger)

    const focusedItemCount = await page.locator(menu_2.menu).locator("[data-focus]").count()
    expect(focusedItemCount).toBe(0)
  })

  test("should not close when moving pointer to submenu and back to parent trigger", async ({ page }) => {
    await page.click(menu_1.trigger)

    await page.hover(menu_1.sub_trigger)
    await page.hover(testid("save-page"))
    await page.hover(menu_1.sub_trigger)

    await expect(page.locator(menu_1.menu)).toBeVisible()
    await expect(page.locator(menu_2.menu)).toBeVisible()
  })

  test("should close submenu when moving pointer away", async ({ page }) => {
    await page.click(menu_1.trigger)
    await page.hover(menu_2.trigger)

    const menu_el = page.locator(menu_2.trigger)
    const bbox = await rect(menu_el)

    await page.hover("body", { position: { x: bbox.x - 20, y: bbox.height / 2 + bbox.y } })
    await expect(page.locator(menu_2.menu)).toBeHidden()
    await expect(page.locator(menu_1.menu)).toBeFocused()
  })

  test("should close open submenu when moving pointer to parent menu item", async ({ page }) => {
    await page.click(menu_1.trigger)
    await expect(page.locator(menu_1.menu)).toBeVisible()
    await page.hover(menu_2.trigger)
    await expect(page.locator(menu_2.menu)).toBeVisible()

    const menuitem = testid("new-tab")

    await page.hover(menuitem)
    // dispatch extra mouse movement to trigger hover
    await page.locator(menuitem).dispatchEvent("pointermove")

    await expect(page.locator(menu_2.menu)).toBeHidden()
    await expect(page.locator(menu_1.menu)).toBeVisible()
    await expect(page.locator(menu_1.menu)).toBeFocused()
    await expectToBeFocused(page, testid("new-tab"))
  })
})

test.describe("nested menu / controlled", () => {
  const share = { trigger: testid("share"), menu: testid("share-submenu") }
  const exportMenu = { trigger: testid("export"), menu: testid("export-submenu") }

  test.beforeEach(async ({ page }) => {
    await page.goto("/menu/nested-controlled")
    await page.click(menu_1.trigger)
    await expect(page.locator(menu_1.menu)).toBeVisible()
  })

  test("should only open the submenu the pointer rests on", async ({ page, ui }) => {
    // sweep past both submenu triggers before the open delay
    await ui.movePointerTo(share.trigger)
    await ui.movePointerTo(testid("delete"), 3)
    await page.waitForTimeout(400)
    await expect(page.locator(share.menu)).toBeHidden()
    await expect(page.locator(exportMenu.menu)).toBeHidden()

    await ui.movePointerTo(share.trigger)
    await expect(page.locator(share.menu)).toBeVisible()

    await ui.movePointerTo(testid("email"), 8)
    await page.waitForTimeout(400)
    await expect(page.locator(share.menu)).toBeVisible()
  })
})
