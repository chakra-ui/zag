import AxeBuilder from "@axe-core/playwright"
import { expect, type Locator, type Page } from "@playwright/test"

export async function a11y(page: Page, selector = "main", disableRules: string[] = []) {
  await page.waitForSelector(selector)

  const results = await new AxeBuilder({ page: page as any })
    // label-content-name-mismatch flags placeholder text in examples; tracked separately
    .disableRules(["color-contrast", "label-content-name-mismatch", ...disableRules])
    .include(selector)
    .analyze()

  expect(results.violations).toEqual([])
}

export const testid = (part: string) => `[data-testid=${esc(part)}]`

export const getFocusPosition = (el: Locator, options: { skip?: string } = {}) => {
  return el.evaluate((node, skip) => {
    const active = node.ownerDocument.activeElement
    if (!active || active === node.ownerDocument.body) return "none"
    if (active === node) return "same"
    if (skip && active.closest(skip)) return "inside"
    const position = node.compareDocumentPosition(active)
    if (position & Node.DOCUMENT_POSITION_CONTAINED_BY) return "inside"
    return position & Node.DOCUMENT_POSITION_FOLLOWING ? "after" : "before"
  }, options.skip)
}

export const controls = (page: Page) => {
  return {
    num: async (id: string, value: string) => {
      const el = page.locator(testid(id))
      await el.selectText()
      await page.keyboard.press("Backspace")
      await el.fill(value)
      await page.keyboard.press("Enter")
    },
    bool: async (id: string, value = true) => {
      const el = page.locator(testid(id))
      // React tracks checkbox changes via `click`, so assigning `checked` directly is not observed.
      await el.evaluate((node, checked) => {
        const input = node as HTMLInputElement
        if (input.checked !== checked) input.click()
      }, value)
    },
    select: async (id: string, value: string) => {
      const el = page.locator(testid(id))
      await el.selectOption(value)
    },
    text: async (id: string, value: string) => {
      const el = page.locator(testid(id))
      await el.fill(value)
      await page.keyboard.press("Enter")
    },
    date: async (id: string, value: string) => {
      const el = page.locator(testid(id))
      await el.fill(value)
    },
  }
}

export const part = (scope: string, name: string) => `[data-${scope}-${name}]`

/** Hides it with `display: none` while keeping it rendered, as an app hides an item it doesn't remove */
export const hideElement = (el: Locator) =>
  el.evaluate((node) => {
    ;(node as HTMLElement).style.display = "none"
  })

/** Disables a rendered button or field, as an app does once its action no longer applies */
export const disableElement = (el: Locator) =>
  el.evaluate((node: HTMLButtonElement) => {
    node.disabled = true
    // Svelte clears attributes it didn't set when it renders
    new MutationObserver(() => {
      if (!node.disabled) node.disabled = true
    }).observe(node, { attributeFilter: ["disabled"] })
  })

/** Takes the focused element away: removed, hidden with `display: none`, or made inert */
export const dropFocusedElement = (page: Page, how: "remove" | "hide" | "inert") =>
  page.evaluate((how) => {
    const el = document.activeElement as HTMLElement | null
    if (!el || el === document.body) throw new Error("Nothing is focused")
    if (how === "remove") el.remove()
    else if (how === "hide") el.style.display = "none"
    else el.inert = true
  }, how)

/** Makes everything around the element inert, so Tab has nowhere else to go on the page */
export const makeOnlyTabStop = (el: Locator) =>
  el.evaluate((node) => {
    for (let el: Element = node; el.parentElement && el !== document.body; el = el.parentElement) {
      for (const sibling of el.parentElement.children) {
        if (sibling !== el) (sibling as HTMLElement).inert = true
      }
    }
  })

export const esc = (str: string) => `"${str.replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`

export const clickViz = (page: Page) => page.locator("text=Visualizer").first().click()

export const clickControls = (page: Page) =>
  page.locator(".toolbar nav > button", { hasText: "Controls" }).first().click()

export const paste = (node: HTMLElement, value: string) => {
  const clipboardData = new DataTransfer()
  clipboardData.setData("text/plain", value)
  const event = new ClipboardEvent("paste", {
    clipboardData,
    bubbles: true,
    cancelable: true,
  })
  node.dispatchEvent(event)
}

export const nativeInput = (node: HTMLInputElement | HTMLTextAreaElement, value: string) => {
  const event = new InputEvent("input", {
    bubbles: true,
    inputType: "insertFromPaste",
  })

  const __input__setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set
  const __textarea__setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value")?.set

  const textValue = `${node.value}${value}`

  const set = node.localName === "input" ? __input__setter : __textarea__setter
  set?.call(node, textValue)

  node.dispatchEvent(event)
}

// The page center can land on a centered example's popup; the canvas padding corner is always empty
export const clickOutside = async (page: Page) => {
  const main = page.locator("main").first()
  if (await main.count()) return main.click({ position: { x: 4, y: 4 }, force: true })
  return page.click("body", { force: true })
}

/** A page button that counts its clicks, for checking whether a press outside a popup reaches the page */
export async function addOutsideButton(page: Page) {
  await page.locator("main").evaluate((main) => {
    const button = document.createElement("button")
    button.type = "button"
    button.textContent = "Outside"
    button.dataset.clicks = "0"
    button.addEventListener("click", () => (button.dataset.clicks = `${Number(button.dataset.clicks) + 1}`))
    // first, so the open list can't cover it
    main.prepend(button)
  })
}

export const outsideButton = (page: Page) => page.getByRole("button", { name: "Outside", exact: true })

/** Raw mouse input: a blocked page fails Playwright's check that the button receives the click */
export async function pressOutsideButton(page: Page) {
  const box = await outsideButton(page).boundingBox()
  if (!box) throw new Error("Outside button not found")
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2)
}

export async function seeOutsideClicks(page: Page, count: number) {
  await expect(outsideButton(page)).toHaveAttribute("data-clicks", `${count}`)
}

export const rect = async (el: Locator) => {
  const bbox = await el.boundingBox()

  if (!bbox) {
    throw new Error("Element not found")
  }

  return {
    ...bbox,
    midX: bbox.x + bbox.width / 2,
    midY: bbox.y + bbox.height / 2,
    maxX: bbox.x + bbox.width,
    maxY: bbox.y + bbox.height,
  }
}

export const approximatelyEqual = (a: number, b: number, tolerance = 1) => Math.abs(a - b) <= tolerance

export async function isInViewport(viewport: Locator, el: Locator) {
  const bbox = await rect(el)
  const viewportBbox = await rect(viewport)
  return (
    bbox.x >= viewportBbox.x &&
    bbox.y >= viewportBbox.y &&
    bbox.x + bbox.width <= viewportBbox.x + viewportBbox.width &&
    bbox.y + bbox.height <= viewportBbox.y + viewportBbox.height
  )
}

export const repeat = async (count: number, fn: () => unknown) => {
  await [...new Array(count)].reduce((p) => p.then(fn), Promise.resolve())
}

export const pointer = {
  down(el: Locator) {
    return el.dispatchEvent("pointerdown", { pointerType: "mouse", button: 0 })
  },
  up(el: Locator) {
    return el.dispatchEvent("pointerup", { pointerType: "mouse", button: 0 })
  },
  async move(el: Locator) {
    await el.hover()
    return el.dispatchEvent("pointermove", { button: 0 })
  },
}

export const textSelection = (page: Page) => {
  return page.evaluate(() => window.getSelection()?.toString())
}

export type SwipeDirection = "left" | "right" | "up" | "down"

const swipeDirections = new Set<SwipeDirection>(["left", "right", "up", "down"])

export async function mouseSwipe(
  page: Page,
  locator: Locator,
  direction: SwipeDirection,
  distance: number = 100,
  duration: number = 500,
  release: boolean = true,
): Promise<void> {
  if (!swipeDirections.has(direction)) {
    throw new Error("Invalid direction. Use 'left', 'right', 'up', or 'down'.")
  }

  await locator.waitFor({ state: "visible" })
  const box = await rect(locator)
  if (!box) {
    throw new Error("Could not determine the element bounding box.")
  }

  // Calculate start and end points for the swipe
  const startX = box.midX
  const startY = box.midY

  let endX = startX
  let endY = startY

  switch (direction) {
    case "left":
      endX = startX - distance
      break
    case "right":
      endX = startX + distance
      break
    case "up":
      endY = startY - distance
      break
    case "down":
      endY = startY + distance
      break
  }

  // Perform the swipe action using mouse drag
  await page.mouse.move(startX, startY)
  await page.mouse.down()
  await page.mouse.move(endX, endY, { steps: Math.max(duration / 10, 1) }) // Smoothness based on duration
  if (release) {
    await page.mouse.up()
  }
}

export async function touchSwipe(
  page: Page,
  locator: Locator,
  direction: SwipeDirection,
  distance: number = 100,
  duration: number = 500,
): Promise<void> {
  if (!swipeDirections.has(direction)) {
    throw new Error("Invalid direction. Use 'left', 'right', 'up', or 'down'.")
  }

  await locator.waitFor({ state: "visible" })
  const box = await rect(locator)

  const startX = box.midX
  const startY = box.midY

  let endX = startX
  let endY = startY

  switch (direction) {
    case "left":
      endX = startX - distance
      break
    case "right":
      endX = startX + distance
      break
    case "up":
      endY = startY - distance
      break
    case "down":
      endY = startY + distance
      break
  }

  const steps = Math.max(Math.floor(duration / 16), 1)

  await page.evaluate(
    async ({ selector, startX, startY, endX, endY, steps }) => {
      const target = document.querySelector(selector)
      if (!(target instanceof HTMLElement)) throw new Error("Swipe target not found")

      const createTouch = (x: number, y: number) =>
        new Touch({ identifier: 0, target, clientX: x, clientY: y, pageX: x, pageY: y })

      const dispatch = (type: string, x: number, y: number, active: boolean) => {
        const touch = createTouch(x, y)
        const touches = active ? [touch] : []
        target.dispatchEvent(
          new TouchEvent(type, {
            bubbles: true,
            cancelable: true,
            touches,
            targetTouches: touches,
            changedTouches: [touch],
          }),
        )
      }

      dispatch("touchstart", startX, startY, true)
      for (let index = 1; index <= steps; index++) {
        const progress = index / steps
        const x = startX + (endX - startX) * progress
        const y = startY + (endY - startY) * progress
        dispatch("touchmove", x, y, true)
        await new Promise((resolve) => requestAnimationFrame(() => resolve(undefined)))
      }
      dispatch("touchend", endX, endY, false)
    },
    {
      selector: await locator.evaluate((el) => {
        const attr = "data-zag-touch-swipe"
        if (!el.hasAttribute(attr)) el.setAttribute(attr, Math.random().toString(36).slice(2))
        return `[${attr}="${el.getAttribute(attr)}"]`
      }),
      startX,
      startY,
      endX,
      endY,
      steps,
    },
  )
}

// Through the browser's own input, so it scrolls like a finger
export async function realTouchSwipe(
  page: Page,
  locator: Locator,
  direction: SwipeDirection,
  distance: number = 100,
  options: { steps?: number; from?: "center" | "edge" } = {},
): Promise<void> {
  const { steps = 10, from = "center" } = options
  await locator.waitFor({ state: "visible" })
  const box = await rect(locator)
  const cdp = await page.context().newCDPSession(page)
  const touch = (type: "touchStart" | "touchMove" | "touchEnd", x: number, y: number) =>
    cdp.send("Input.dispatchTouchEvent", { type, touchPoints: type === "touchEnd" ? [] : [{ x, y, id: 1 }] })

  const dx = direction === "left" ? -distance : direction === "right" ? distance : 0
  const dy = direction === "up" ? -distance : direction === "down" ? distance : 0

  const inset = 20
  const startX = from === "edge" && dx ? (dx > 0 ? box.x + inset : box.x + box.width - inset) : box.midX
  const startY = from === "edge" && dy ? (dy > 0 ? box.y + inset : box.y + box.height - inset) : box.midY

  await touch("touchStart", startX, startY)
  for (let index = 1; index <= steps; index++) {
    await touch("touchMove", startX + (dx * index) / steps, startY + (dy * index) / steps)
    await page.waitForTimeout(16)
  }
  await touch("touchEnd", startX + dx, startY + dy)
  await cdp.detach()
}

export async function touchPointerSwipe(
  page: Page,
  locator: Locator,
  direction: SwipeDirection,
  distance: number = 100,
  duration: number = 500,
): Promise<void> {
  if (!swipeDirections.has(direction)) {
    throw new Error("Invalid direction. Use 'left', 'right', 'up', or 'down'.")
  }

  await locator.waitFor({ state: "visible" })
  const box = await rect(locator)

  const startX = box.midX
  const startY = box.midY

  let endX = startX
  let endY = startY

  switch (direction) {
    case "left":
      endX = startX - distance
      break
    case "right":
      endX = startX + distance
      break
    case "up":
      endY = startY - distance
      break
    case "down":
      endY = startY + distance
      break
  }

  const selector = await locator.evaluate((el) => {
    const attr = "data-zag-touch-pointer-swipe"
    if (!el.hasAttribute(attr)) el.setAttribute(attr, Math.random().toString(36).slice(2))
    return `[${attr}="${el.getAttribute(attr)}"]`
  })

  const steps = Math.max(Math.floor(duration / 16), 1)

  await page.evaluate(
    async ({ selector, startX, startY, endX, endY, steps }) => {
      const target = document.querySelector(selector)
      if (!(target instanceof HTMLElement)) throw new Error("Swipe target not found")

      const dispatch = (type: string, x: number, y: number, buttons: number) => {
        target.dispatchEvent(
          new PointerEvent(type, {
            bubbles: true,
            cancelable: true,
            composed: true,
            pointerId: 1,
            pointerType: "touch",
            isPrimary: true,
            button: 0,
            buttons,
            clientX: x,
            clientY: y,
            pressure: buttons ? 0.5 : 0,
          }),
        )
      }

      dispatch("pointerdown", startX, startY, 1)
      for (let index = 1; index <= steps; index++) {
        const progress = index / steps
        const x = startX + (endX - startX) * progress
        const y = startY + (endY - startY) * progress
        dispatch("pointermove", x, y, 1)
        await new Promise((resolve) => requestAnimationFrame(() => resolve(undefined)))
      }
      dispatch("pointerup", endX, endY, 0)
    },
    { selector, startX, startY, endX, endY, steps },
  )
}

export function moveCaret(input: Locator, start: number, end = start) {
  return input.evaluate((el) => {
    if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) {
      el.setSelectionRange(start, end)
    }

    throw new Error("Element is not an input or textarea")
  })
}

export function getCaret(input: Locator) {
  return input.evaluate((el) => {
    if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) {
      return {
        start: el.selectionStart,
        end: el.selectionEnd,
      }
    }

    throw new Error("Element is not an input or textarea")
  })
}

export async function retry<T>(
  fn: () => Promise<T>,
  options: {
    maxAttempts?: number
    delay?: number
    backoffMultiplier?: number
  } = {},
): Promise<T> {
  const { maxAttempts = 3, delay = 100, backoffMultiplier = 1.5 } = options
  let currentDelay = delay
  let lastError: Error

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn()
    } catch (error) {
      lastError = error as Error

      if (attempt === maxAttempts) {
        throw lastError
      }

      // Wait before retrying
      await new Promise((resolve) => setTimeout(resolve, currentDelay))
      currentDelay = Math.floor(currentDelay * backoffMultiplier)
    }
  }

  throw lastError!
}

/** Runs every animation frame `ms` late, like a slow device or a throttled iframe. Input still arrives on time. */
export const delayFrames = (page: Page, ms: number) =>
  page.evaluate((ms) => {
    const raf = window.requestAnimationFrame.bind(window)
    window.requestAnimationFrame = (callback) => window.setTimeout(() => raf(callback), ms)
    window.cancelAnimationFrame = (id) => window.clearTimeout(id)
  }, ms)

/** Opens an example's popup window */
export async function openPopupWindow(page: Page) {
  const [popup] = await Promise.all([
    page.waitForEvent("popup"),
    page.getByRole("button", { name: "Open popup" }).click(),
  ])
  await expect(popup.locator("main")).toBeVisible()
  return popup
}

/** Stops the page's frames and timers, like a browser does to a hidden page */
export async function pausePage(page: Page) {
  await page.evaluate(() => {
    window.requestAnimationFrame = () => 0
    window.setTimeout = (() => 0) as unknown as typeof window.setTimeout
  })
}

export async function seeBelow(content: Locator, trigger: Locator) {
  await expect(async () => {
    const contentBox = (await content.boundingBox())!
    const triggerBox = (await trigger.boundingBox())!
    const gap = contentBox.y - (triggerBox.y + triggerBox.height)
    expect(gap).toBeGreaterThanOrEqual(0)
    expect(gap).toBeLessThan(20)
  }).toPass({ timeout: 2000 })
}
