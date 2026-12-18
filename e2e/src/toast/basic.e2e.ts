import { ToastModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"

let I: ToastModel

async function clickExact(page: Page, name: string, times = 1) {
  for (let i = 0; i < times; i++) await page.getByRole("button", { name, exact: true }).click()
}

function moveOutOfGroup(page: Page) {
  return page.mouse.move(20, 20)
}

async function grabToastHeight(index = 0) {
  return (await I.grabToastBox({ index }))?.height ?? 0
}

// Grows the content without changing the toast's width, like a late font load
function enlargeTitle(page: Page) {
  return page
    .locator("[data-toast-title]")
    .first()
    .evaluate((el) => {
      ;(el as HTMLElement).style.fontSize = "2em"
    })
}

// Toasts slide into place, so wait until the layout settles
async function seeToastsDontOverlap(page: Page) {
  await expect(async () => {
    const boxes = await page
      .locator("[data-toast-root]")
      .evaluateAll((nodes) => nodes.map((node) => node.getBoundingClientRect().toJSON()).sort((a, b) => a.y - b.y))
    for (let i = 1; i < boxes.length; i++) {
      expect(boxes[i - 1].y + boxes[i - 1].height).toBeLessThanOrEqual(boxes[i].y)
    }
  }).toPass()
}

/** Moves the pointer into the gap above the `index`th toast and checks the stack never collapses on the way */
async function hoverGapAbove(page: Page, index: number) {
  const boxes = await page
    .locator("[data-toast-root]")
    .evaluateAll((nodes) => nodes.map((node) => node.getBoundingClientRect().toJSON()).sort((a, b) => a.y - b.y))
  const stayedExpanded = page
    .locator("[data-toast-root]")
    .first()
    .evaluate(
      (toast) =>
        new Promise<boolean>((resolve) => {
          let collapsed = false
          const observer = new MutationObserver(() => {
            collapsed ||= !toast.hasAttribute("data-stack")
          })
          observer.observe(toast, { attributes: true, attributeFilter: ["data-stack"] })
          setTimeout(() => {
            observer.disconnect()
            resolve(!collapsed)
          }, 1000)
        }),
    )
  const [above, below] = [boxes[index - 1], boxes[index]]
  await page.mouse.move(below.x + below.width / 2, (above.bottom + below.y) / 2, { steps: 12 })
  expect(await stayedExpanded).toBe(true)
}

async function seeToastInPlacement(page: Page, placement: string) {
  const viewport = page.viewportSize()!
  const toaster = new ToastModel({ page, label: new RegExp(`, ${placement} \\(`) })
  await clickExact(page, placement)
  await toaster.seeToast(`Toast at ${placement}`)

  const box = (await toaster.grabToastBox())!
  const [side, align] = placement.split("-")
  expect(box.y < viewport.height / 2).toBe(side === "top")
  expect(box.x < viewport.width / 2).toBe(align === "start")
}

test.describe("toast / basic", () => {
  test.beforeEach(async ({ page }) => {
    I = new ToastModel({ page })
    await page.goto("/toast/basic")
  })

  test("renders a status with title and description", async ({ page }) => {
    await clickExact(page, "Show toast")
    await I.seeNumberOfToasts(1)
    await I.seeToastName("Event created")
    await I.seeToastDescription("Sunday, December 3 at 9:00 AM")
  })

  test("sets the type", async ({ page }) => {
    await clickExact(page, "Success")
    await I.seeToastType("success")
    await clickExact(page, "Error")
    await I.seeToastType("error")
    await clickExact(page, "Warning")
    await I.seeToastType("warning")
    await clickExact(page, "Info")
    await I.seeToastType("info")
    await clickExact(page, "Loading")
    await I.seeToastType("loading")
  })

  test("[pauseOnPageIdle] focusing an iframe on the page doesn't pause toasts", async ({ page }) => {
    await page.evaluate(() => {
      const iframe = document.createElement("iframe")
      iframe.srcdoc = "<input>"
      iframe.style.cssText = "position: fixed; top: 200px; left: 0"
      document.body.append(iframe)
    })
    await clickExact(page, "Show toast")
    await page.frameLocator("iframe").locator("input").click()
    await I.seeNumberOfToasts(1)
    await I.dontSeeToastsArePaused()
  })

  test("[pauseOnPageIdle] leaving the window pauses toasts", async ({ page }) => {
    await clickExact(page, "Show toast")
    await page.evaluate(() => {
      document.hasFocus = () => false
      window.dispatchEvent(new Event("blur"))
    })
    await I.seeToastsArePaused()
  })

  test("close button removes the toast", async ({ page }) => {
    await clickExact(page, "Loading")
    await I.clickCloseTrigger({ force: true })
    await I.seeNumberOfToasts(0)
  })

  test("escape dismisses the focused toast", async ({ page }) => {
    await clickExact(page, "Loading")
    await I.focusToast()
    await I.pressKey("Escape")
    await I.seeNumberOfToasts(0)
  })

  test("updates the height when the content wraps onto more lines", async ({ page, ui }) => {
    await clickExact(page, "Show toast")
    await expect.poll(() => grabToastHeight()).toBeGreaterThan(0)
    const initialHeight = await grabToastHeight()

    await ui.resizeWindow({ width: 200, height: 720 })
    await expect.poll(() => grabToastHeight()).toBeGreaterThan(initialHeight)
  })

  // Shows the toast first: at 200px the example's toolbar covers the trigger
  test("updates the height when the content wraps onto fewer lines", async ({ page, ui }) => {
    await clickExact(page, "Show toast")
    await expect.poll(() => grabToastHeight()).toBeGreaterThan(0)
    const baseHeight = await grabToastHeight()

    await ui.resizeWindow({ width: 200, height: 720 })
    await expect.poll(() => grabToastHeight()).toBeGreaterThan(baseHeight)
    const wrappedHeight = await grabToastHeight()

    await ui.resizeWindow({ width: 1024, height: 720 })
    await expect.poll(() => grabToastHeight()).toBeLessThan(wrappedHeight)
  })

  test("updates the height when the content grows without a resize", async ({ page }) => {
    await clickExact(page, "Show toast")
    await expect.poll(() => grabToastHeight()).toBeGreaterThan(0)
    const initialHeight = await grabToastHeight()

    await enlargeTitle(page)
    await expect.poll(() => grabToastHeight()).toBeGreaterThan(initialHeight)
  })
})

test.describe("toast / overlap", () => {
  test.beforeEach(async ({ page }) => {
    // The page renders an idle group with the same placement first
    I = new ToastModel({ locator: page.locator("[data-toast-group]:has([data-toast-root])") })
    await page.goto("/toast/overlap")
  })

  test("overlaps toasts by default", async ({ page }) => {
    await clickExact(page, "Show toast", 3)
    await I.seeNumberOfToasts(3)
    await I.dontSeeToastsAreStacked()
  })

  test("hover expands the stack and pauses", async ({ page }) => {
    await clickExact(page, "Show toast", 3)

    await I.hoverToast()
    await I.seeToastsAreStacked()
    await I.seeToastsArePaused()

    await moveOutOfGroup(page)
    await I.dontSeeToastsAreStacked()
  })

  test("hovering the gaps keeps the stack expanded and paused", async ({ page }) => {
    await clickExact(page, "Show toast", 3)
    await I.hoverToast()
    await I.seeToastsAreStacked()
    await page.waitForTimeout(500)

    await hoverGapAbove(page, 1)
    await I.seeToastsAreStacked()
    await I.seeToastsArePaused()

    await hoverGapAbove(page, 2)
    await I.seeToastsAreStacked()
    await I.seeToastsArePaused()

    await moveOutOfGroup(page)
    await I.dontSeeToastsAreStacked()
    await I.dontSeeToastsArePaused()
  })

  test("hotkey focuses the region", async ({ page }) => {
    await clickExact(page, "Show toast", 2)
    await I.pressKey("Alt+T")

    await I.seeGroupIsFocused()
    await I.seeToastsArePaused()
    await I.seeToastsAreStacked()

    await I.clickOutside()
    await I.dontSeeToastsAreStacked()
  })

  test("closing a toast keeps the stack expanded", async ({ page }) => {
    await clickExact(page, "Show toast", 4)

    await I.hoverToast()
    await I.seeToastsAreStacked()
    await seeToastsDontOverlap(page)
    await I.hoverCloseTrigger({ index: 2 })
    await I.clickCloseTrigger({ index: 2, force: true })

    await page.waitForTimeout(16)
    await I.seeToastsAreStacked()

    // Still expanded once the toast is removed and the layout settles
    await I.seeNumberOfToasts(3)
    await page.waitForTimeout(500)
    await I.seeToastsAreStacked()
    await I.seeToastsArePaused()
  })

  test("closing the toast under the pointer keeps the stack expanded", async ({ page }) => {
    await clickExact(page, "Show toast", 3)

    await I.hoverToast()
    await I.seeToastsAreStacked()
    await seeToastsDontOverlap(page)
    await I.hoverCloseTrigger()
    await I.clickCloseTrigger({ force: true })

    await I.seeNumberOfToasts(2)
    await page.waitForTimeout(500)
    await I.seeToastsAreStacked()
    await I.seeToastsArePaused()

    await moveOutOfGroup(page)
    await I.dontSeeToastsAreStacked()
  })

  test("new toasts join the expanded stack without moving the pointer", async ({ page }) => {
    await clickExact(page, "Show toast", 2)
    await I.hoverToast()
    await I.seeToastsAreStacked()

    // The create button keeps focus while the pointer stays over the stack
    await I.pressKey("Space")
    await I.seeNumberOfToasts(3)
    await I.seeToastsAreStacked()
    await I.seeToastsArePaused()

    await moveOutOfGroup(page)
    await I.dontSeeToastsAreStacked()
    await I.pressKey("Space")
    await I.seeNumberOfToasts(4)
    await I.dontSeeToastsAreStacked()
  })

  test("closing a toast with the mouse resumes the rest once the pointer leaves", async ({ page }) => {
    await clickExact(page, "Show toast", 2)
    // Waits for the toast to settle, so the click can't land on a toast that's still animating in
    await I.clickCloseTrigger()
    await I.seeNumberOfToasts(1)

    await moveOutOfGroup(page)
    await I.dontSeeToastsArePaused()
  })
})

test.describe("toast / list", () => {
  test.beforeEach(async ({ page }) => {
    I = new ToastModel({ page })
    await page.goto("/toast/list")
  })

  test("lays toasts out without overlap", async ({ page }) => {
    await clickExact(page, "Show toast", 3)
    await I.seeToastsAreStacked()
    await seeToastsDontOverlap(page)
  })

  test("pauses on hover and resumes on leave", async ({ page }) => {
    await clickExact(page, "Show toast")
    await I.hoverToast()
    await I.seeToastsArePaused()

    await moveOutOfGroup(page)
    await I.seeNumberOfToasts(0)
  })

  test("escape on a focused toast moves focus to the next toast", async ({ page }) => {
    await clickExact(page, "Show toast", 2)
    await I.pressKey("Alt+T")
    await I.pressKey("Tab")
    await I.seeToastsArePaused()

    await I.pressKey("Escape")
    await I.seeNumberOfToasts(1)
    await I.seeToastIsFocused()
    await I.seeToastsArePaused()

    await I.pressKey("Escape")
    await I.seeNumberOfToasts(0)
    await expect(page.getByRole("button", { name: "Show toast", exact: true })).toBeFocused()
  })

  test("closing a focused toast with its close button moves focus to the next toast", async ({ page }) => {
    await clickExact(page, "Show toast", 2)
    await I.pressKey("Alt+T")
    await I.pressKey("Tab")
    await I.pressKey("Tab")

    await I.pressKey("Enter")
    await I.seeNumberOfToasts(1)
    await I.seeToastIsFocused()
  })

  test("closing a toast with the mouse resumes the others once the pointer leaves", async ({ page }) => {
    await clickExact(page, "Show toast", 2)
    await I.clickCloseTrigger()
    await I.seeNumberOfToasts(1)

    await moveOutOfGroup(page)
    await I.dontSeeToastsArePaused()
  })

  test("closing a toast with the mouse returns focus to where it came from", async ({ page }) => {
    const showToast = page.getByRole("button", { name: "Show toast", exact: true })
    await clickExact(page, "Show toast")
    await expect(showToast).toBeFocused()

    await I.clickCloseTrigger()
    await I.seeNumberOfToasts(0)
    await expect(showToast).toBeFocused()
  })

  test("closing toasts one by one with the mouse returns focus every time", async ({ page }) => {
    const showToast = page.getByRole("button", { name: "Show toast", exact: true })
    await clickExact(page, "Show toast", 3)
    await I.seeNumberOfToasts(3)

    await I.clickCloseTrigger()
    await I.seeNumberOfToasts(2)
    await expect(showToast).toBeFocused()

    await I.clickCloseTrigger()
    await I.seeNumberOfToasts(1)
    await expect(showToast).toBeFocused()

    await I.clickCloseTrigger()
    await I.seeNumberOfToasts(0)
    await expect(showToast).toBeFocused()
  })

  test("closing a pressed toast with the mouse returns focus to where it was before the toast", async ({ page }) => {
    const showToast = page.getByRole("button", { name: "Show toast", exact: true })
    await clickExact(page, "Show toast")

    await I.clickTitle()
    await I.seeToastIsFocused()

    await I.clickCloseTrigger()
    await I.seeNumberOfToasts(0)
    await expect(showToast).toBeFocused()
  })

  test("closing with the mouse a toast reached with the hotkey returns focus to where it came from", async ({
    page,
  }) => {
    const showToast = page.getByRole("button", { name: "Show toast", exact: true })
    await clickExact(page, "Show toast")
    await I.pressKey("Alt+T")
    await I.pressKey("Tab")
    await I.seeToastIsFocused()

    await I.clickCloseTrigger()
    await I.seeNumberOfToasts(0)
    await expect(showToast).toBeFocused()
  })
})

test.describe("toast / duration", () => {
  test.beforeEach(async ({ page }) => {
    I = new ToastModel({ page })
    await page.goto("/toast/duration")
  })

  test("auto-dismisses after its duration", async ({ page }) => {
    await clickExact(page, "2 seconds")
    await I.seeNumberOfToasts(1)
    await expect(page.locator("[data-toast-root]")).toHaveCount(0, { timeout: 4000 })
  })

  test("persistent toast stays", async ({ page }) => {
    await clickExact(page, "Persistent")
    await page.waitForTimeout(3000)
    await I.seeNumberOfToasts(1)
  })
})

test.describe("toast / placement", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/toast/placement")
  })

  test("renders each toast in its placement", async ({ page }) => {
    await seeToastInPlacement(page, "top-start")
    await seeToastInPlacement(page, "top-end")
    await seeToastInPlacement(page, "bottom-start")
    await seeToastInPlacement(page, "bottom-end")
  })
})

test.describe("toast / action", () => {
  test.beforeEach(async ({ page }) => {
    I = new ToastModel({ page })
    await page.goto("/toast/action")
  })

  test("runs the action and dismisses the toast", async ({ page }) => {
    await clickExact(page, "Remove bookmark")
    await expect(page.getByText("Removed from reading list")).toBeVisible()

    await I.clickActionTrigger()
    await expect(page.getByText("Saved to reading list")).toBeVisible()
    await I.seeNumberOfToasts(0)
  })
})

test.describe("toast / promise", () => {
  test.beforeEach(async ({ page }) => {
    I = new ToastModel({ page })
    await page.goto("/toast/promise")
  })

  test("resolves the loading toast in place", async ({ page }) => {
    await clickExact(page, "Upload")
    await I.seeToastType("loading")
    await I.seeToastTexts(["Uploading photo"])

    await I.seeToastType("success")
    await I.seeToastTexts(["Upload complete"])
  })

  test("rejects the loading toast in place", async ({ page }) => {
    await clickExact(page, "Fail upload")
    await I.seeToastType("loading")

    await I.seeToastType("error")
    await I.seeToastTexts(["Upload failed"])
  })

  test("keeps updates made while loading", async ({ page }) => {
    await clickExact(page, "Upload with message")
    await I.seeToastTexts(["Sending photo.png"])

    await I.seeToastType("success")
    await I.seeToastTexts(["photo.png is ready"])
  })
})

test.describe("toast / update", () => {
  test.beforeEach(async ({ page }) => {
    I = new ToastModel({ page })
    await page.goto("/toast/update")
  })

  test("updates one toast instead of stacking", async ({ page }) => {
    await clickExact(page, "Save draft", 3)
    await I.seeToastTexts(["Saved 3 times"])

    await clickExact(page, "Dismiss")
    await I.seeNumberOfToasts(0)

    await clickExact(page, "Save draft")
    await I.seeToastTexts(["Saved 1 time"])
  })
})

test.describe("toast / max", () => {
  test.beforeEach(async ({ page }) => {
    I = new ToastModel({ page })
    await page.goto("/toast/max")
  })

  test("queues toasts past the limit with their latest update", async ({ page }) => {
    await clickExact(page, "Create three toasts")
    await I.seeToastTexts(["Toast 2", "Toast 1"])

    await clickExact(page, "Update waiting toast")
    await clickExact(page, "Dismiss oldest")
    await I.seeToastTexts(["updated 2 times", "Toast 2"])
  })

  test("dismissing a queued toast cancels it", async ({ page }) => {
    await clickExact(page, "Create three toasts")
    await clickExact(page, "Dismiss waiting toast")
    await clickExact(page, "Dismiss oldest")
    await I.seeToastTexts(["Toast 2"])
  })
})

test.describe("toast / programmatic", () => {
  test.beforeEach(async ({ page }) => {
    I = new ToastModel({ page })
    await page.goto("/toast/programmatic")
  })

  test("pauses and resumes all toasts", async ({ page }) => {
    await clickExact(page, "Show toast", 2)

    await clickExact(page, "Pause all")
    await I.seeToastsArePaused()

    await clickExact(page, "Resume all")
    await I.seeNumberOfToasts(0)
  })

  test("dismisses all toasts", async ({ page }) => {
    await clickExact(page, "Show toast", 2)
    await clickExact(page, "Pause all")
    await clickExact(page, "Dismiss all")
    await I.seeNumberOfToasts(0)
  })
})

test.describe("toast / with dialog", () => {
  test.beforeEach(async ({ page }) => {
    I = new ToastModel({ page })
    await page.goto("/toast/with-dialog")
  })

  test("closing a toast with the pointer restores focus inside the dialog", async ({ page }) => {
    await clickExact(page, "Edit profile")
    const save = page.getByRole("button", { name: "Save", exact: true })
    await save.click()
    await I.seeNumberOfToasts(1)

    await I.clickCloseTrigger({ force: true })
    await I.seeNumberOfToasts(0)
    await expect(page.getByRole("dialog")).toBeVisible()
    await expect(save).toBeFocused()
  })
})
