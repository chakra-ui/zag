import { expect, test } from "./_test"
import { ToastModel } from "./models/toast.model"

let I: ToastModel

test.describe("toast / stacked", () => {
  test.beforeEach(async ({ page }) => {
    I = new ToastModel(page)
    await I.goto("stacked")
  })

  test("should pause on hover region", async () => {
    await I.clickErrorToast(3)

    await I.mouseIntoRegion()
    await I.seeToastArePaused()

    await I.mouseOutOfRegion()
    await I.seeNumOfToasts(0)
  })

  test("dismissing a focused toast with escape moves focus to the next toast", async () => {
    await I.clickErrorToast(2)
    await I.pressHotkey()
    await I.pressKey("Tab")
    await I.seeToastArePaused()

    await I.pressKey("Escape")
    await I.seeNumOfToasts(1)
    await I.seeToastIsFocused(0)
    await I.seeToastArePaused()

    await I.pressKey("Escape")
    await I.seeNumOfToasts(0)
    await I.seeButtonIsFocused("Notify (Error)")
  })

  test("dismissing a focused toast with its close button moves focus to the next toast", async () => {
    await I.clickErrorToast(2)
    await I.pressHotkey()
    await I.pressKey("Tab")
    await I.pressKey("Tab")

    await I.pressKey("Enter")
    await I.seeNumOfToasts(1)
    await I.seeToastIsFocused(0)
  })

  test("closing a toast with the mouse resumes the others once the pointer leaves", async () => {
    await I.clickErrorToast(2)
    await I.closeNthToast(0)
    await I.seeNumOfToasts(1)

    await I.mouseOutOfRegion()
    await I.seeToastsAreNotPaused()
  })

  test("interacting with toast does not close dialog", async () => {
    if (process.env.FRAMEWORK !== "react") return
    await I.clickLoadingToast()
    await I.openDialog()
    await I.clickNthCloseButton(0)

    await I.seeDialog()
    await I.seeNumOfToasts(0)
  })

  test("should update the toast height when its content wraps onto more lines", async () => {
    await I.clickLoadingToast()
    await expect.poll(() => I.getToastHeight()).toBeGreaterThan(0)
    const initialHeight = await I.getToastHeight()

    await I.resizeWindow({ width: 200, height: 720 })
    await expect.poll(() => I.getToastHeight()).toBeGreaterThan(initialHeight)
  })

  test("should update the toast height when its content wraps onto fewer lines", async () => {
    await I.resizeWindow({ width: 200, height: 720 })
    await I.clickLoadingToast()
    await expect.poll(() => I.getToastHeight()).toBeGreaterThan(0)
    const initialHeight = await I.getToastHeight()

    await I.resizeWindow({ width: 1024, height: 720 })
    await expect.poll(() => I.getToastHeight()).toBeLessThan(initialHeight)
  })

  test("should update the toast height when its text changes", async () => {
    await I.clickErrorToast()
    await expect.poll(() => I.getToastHeight()).toBeGreaterThan(0)
    const initialHeight = await I.getToastHeight()

    await I.appendToLatestToast(2)
    await expect.poll(() => I.getToastHeight()).toBeGreaterThan(initialHeight)
  })

  test("should update the toast height when its content grows without a resize", async () => {
    await I.clickLoadingToast()
    await expect.poll(() => I.getToastHeight()).toBeGreaterThan(0)
    const initialHeight = await I.getToastHeight()

    await I.enlargeTitle()
    await expect.poll(() => I.getToastHeight()).toBeGreaterThan(initialHeight)
  })
})

test.describe("toast / overlapping", () => {
  test.beforeEach(async ({ page }) => {
    I = new ToastModel(page)
    await I.goto("overlap")
  })

  test("should render/remove error toast", async () => {
    await I.clickErrorToast()
    await I.seeToast("Ooops!")
    await I.seeNumOfToasts(0)
  })

  test("should overlap toasts by default", async () => {
    await I.clickErrorToast(3)
    await I.seeNumOfToasts(3)
    await I.seeToastsOverlap()
  })

  test("hover on region should expand region", async () => {
    await I.clickLoadingToast(3)

    await I.mouseIntoRegion()
    await I.seeToastsStacked()

    await I.mouseOutOfRegion()
    await I.seeToastsOverlap()
  })

  test("new toasts join the expanded stack without moving the pointer", async () => {
    await I.clickLoadingToast(2)
    await I.mouseIntoRegion()
    await I.seeToastsStacked()

    // The create button still has focus while the pointer stays over the stack.
    await I.page.keyboard.press("Space")
    await I.seeNumOfToasts(3)
    await I.seeToastsStacked()
    await I.seeToastArePaused()

    await I.mouseOutOfRegion()
    await I.seeToastsOverlap()
    await I.page.keyboard.press("Space")
    await I.seeNumOfToasts(4)
    await I.seeToastsOverlap()
  })

  test("focus on region on hotkey press", async () => {
    await I.clickErrorToast(2)
    await I.pressHotkey()

    await I.seeRegionIsFocused()
    await I.seeToastArePaused()
    await I.seeToastsStacked()

    await I.clickOutside()
    await I.seeToastsOverlap()
  })

  test("closing a toast with the mouse resumes the last toast once the pointer leaves", async () => {
    await I.clickErrorToast(2)
    await I.closeNthToast(0)
    await I.seeNumOfToasts(1)

    await I.mouseOutOfRegion()
    await I.seeToastsAreNotPaused()
  })

  test("should pause all toast on click pause", async () => {
    await I.clickErrorToast(2)

    // pause
    await I.clickButton("Pause All")
    await I.seeToastArePaused()

    // resume
    await I.clickButton("Resume All")
    await I.seeNumOfToasts(0)
  })

  test("close all", async () => {
    await I.clickErrorToast(2)
    // pause to make it actually works
    await I.clickButton("Pause All")
    await I.clickButton("Close All")
    await I.seeNumOfToasts(0)
  })

  test("closing a toast should keep it expanded", async () => {
    await I.clickLoadingToast(4)

    await I.mouseIntoRegion()
    await I.hoverNthCloseButton(2)
    await I.clickNthCloseButton(2)

    await I.page.waitForTimeout(16)
    await I.seeToastsStacked()
  })
})

test.describe("toast / rtl", () => {
  test.beforeEach(async ({ page }) => {
    I = new ToastModel(page)
    await I.goto("rtl")
  })

  test("a start placement sits on the right", async ({ page }) => {
    await page.getByRole("button", { name: "Show at start" }).click()
    await I.seeToastOnSide("right")
  })

  test("an end placement sits on the left, and moves to the right in ltr", async ({ page }) => {
    await page.getByRole("button", { name: "Show at end" }).click()
    await I.seeToastOnSide("left")

    await page.getByRole("checkbox", { name: "RTL" }).uncheck()
    await I.seeToastOnSide("right")
  })
})
