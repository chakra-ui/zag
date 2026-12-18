// @vitest-environment jsdom

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { isFocusVisible, listenerMap, trackFocusVisible } from "../src"

describe("focus visible", () => {
  let descriptor: PropertyDescriptor

  // The teardown `trackFocusVisible` returns only drops the change handler, so the
  // patched prototype and the listener map outlive each test.
  beforeEach(() => {
    descriptor = Object.getOwnPropertyDescriptor(HTMLElement.prototype, "focus")!
    listenerMap.delete(window)
  })

  afterEach(() => {
    window.dispatchEvent(new Event("beforeunload"))
    Object.defineProperty(HTMLElement.prototype, "focus", descriptor)
    listenerMap.delete(window)
    document.body.replaceChildren()
  })

  // Storybook 10.0–10.5's `enhanceContext` loader. The getter reads `this.ownerDocument`, which
  // throws off the prototype.
  const installStorybookFocus = () => {
    const originalFocus = HTMLElement.prototype.focus
    let currentFocus = originalFocus
    const noopFocus = () => {}
    const focusingElements = new Set<HTMLElement>()
    const accessor: PropertyDescriptor = {
      configurable: true,
      set: (newFocus) => {
        currentFocus = newFocus
      },
      get(this: HTMLElement) {
        if (!this.ownerDocument?.defaultView) return noopFocus
        if (focusingElements.has(this)) return originalFocus
        focusingElements.add(this)
        setTimeout(() => focusingElements.delete(this), 0)
        return currentFocus
      },
    }
    Object.defineProperty(HTMLElement.prototype, "focus", accessor)
    return accessor
  }

  // Module state (e.g. a pending keydown) leaks between tests, so interaction tests load a fresh copy
  const loadFresh = async () => {
    vi.resetModules()
    return import("../src")
  }

  const pointerdown = (el: Element) => {
    const type = typeof PointerEvent === "undefined" ? "mousedown" : "pointerdown"
    el.dispatchEvent(new MouseEvent(type, { bubbles: true }))
  }

  const pointermove = (el: Element, clientX: number) => {
    const type = typeof PointerEvent === "undefined" ? "mousemove" : "pointermove"
    el.dispatchEvent(new MouseEvent(type, { bubbles: true, clientX }))
  }

  const keydown = (el: Element, key: string) => {
    el.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true }))
  }

  const renderDialog = () => {
    const trigger = document.body.appendChild(document.createElement("button"))
    const closeButton = document.createElement("button")
    // Opening the dialog moves focus into it programmatically
    const open = () => {
      document.body.appendChild(closeButton)
      closeButton.focus()
    }
    return { trigger, closeButton, open }
  }

  it("should report pointer movement to modality subscribers without changing focus-visible notifications", async () => {
    const fv = await loadFresh()
    const { trigger } = renderDialog()
    const onModalityChange = vi.fn()
    const onFocusChange = vi.fn()
    const unsubscribe = fv.trackInteractionModality({ onChange: onModalityChange })
    const unsubscribeFocus = fv.trackFocusVisible({ onChange: onFocusChange })
    try {
      keydown(trigger, "Tab")
      expect(onModalityChange).toHaveBeenLastCalledWith({ modality: "keyboard" })
      expect(onFocusChange).toHaveBeenLastCalledWith({ isFocusVisible: true, modality: "keyboard" })
      onModalityChange.mockClear()
      onFocusChange.mockClear()

      pointermove(trigger, 12)
      pointermove(trigger, 24)

      expect(fv.getInteractionModality()).toBe("pointer")
      expect(onModalityChange).toHaveBeenCalledExactlyOnceWith({ modality: "pointer" })
      expect(onFocusChange).not.toHaveBeenCalled()

      pointerdown(trigger)
      expect(onFocusChange).toHaveBeenCalledExactlyOnceWith({ isFocusVisible: false, modality: "pointer" })

      unsubscribe()
      keydown(trigger, "Tab")
      pointermove(trigger, 36)
      expect(onModalityChange).toHaveBeenCalledTimes(2)
    } finally {
      unsubscribe()
      unsubscribeFocus()
    }
  })

  it("should keep focus visible when the pointer moves after keyboard interaction", async () => {
    const fv = await loadFresh()
    const { trigger } = renderDialog()
    const onFocusChange = vi.fn()
    const unsubscribe = fv.trackFocusVisible({ onChange: onFocusChange })

    keydown(trigger, "Tab")
    onFocusChange.mockClear()
    pointermove(trigger, 12)

    expect(fv.getInteractionModality()).toBe("pointer")
    expect(fv.isFocusVisible()).toBe(true)
    expect(onFocusChange).not.toHaveBeenCalled()
    unsubscribe()
  })

  it("should keep focus rings on when the pointer moves before a keyboard-opened dialog takes focus", async () => {
    const fv = await loadFresh()
    fv.trackFocusVisible()

    const { trigger, closeButton, open } = renderDialog()
    trigger.focus()
    keydown(trigger, "Enter")
    pointermove(trigger, 12)
    open()

    expect(document.activeElement).toBe(closeButton)
    expect(fv.isFocusVisible()).toBe(true)
  })

  it("should notify both subscribers on a virtual click", async () => {
    const fv = await loadFresh()
    const { trigger } = renderDialog()
    const onModalityChange = vi.fn()
    const onFocusChange = vi.fn()
    const unsubscribe = fv.trackInteractionModality({ onChange: onModalityChange })
    const unsubscribeFocus = fv.trackFocusVisible({ onChange: onFocusChange })

    pointerdown(trigger)
    trigger.dispatchEvent(new MouseEvent("click", { bubbles: true, detail: 0 }))

    expect(onModalityChange).toHaveBeenLastCalledWith({ modality: "virtual" })
    expect(onFocusChange).toHaveBeenLastCalledWith({ isFocusVisible: true, modality: "virtual" })
    unsubscribe()
    unsubscribeFocus()
  })

  it("should show focus when focus({ focusVisible: true }) follows a pointer interaction", async () => {
    const fv = await loadFresh()
    const { trigger, closeButton } = renderDialog()
    document.body.appendChild(closeButton)
    const onFocusChange = vi.fn()
    const unsubscribe = fv.trackFocusVisible({ onChange: onFocusChange })

    pointerdown(trigger)
    trigger.focus()
    onFocusChange.mockClear()

    let visibleDuringFocus: boolean | undefined
    closeButton.addEventListener("focus", () => (visibleDuringFocus = fv.isFocusVisible()), { once: true })
    closeButton.focus({ focusVisible: true })

    expect(visibleDuringFocus).toBe(true)
    expect(fv.isFocusVisible()).toBe(true)
    expect(onFocusChange).toHaveBeenCalledExactlyOnceWith({ isFocusVisible: true, modality: "pointer" })
    unsubscribe()
  })

  it("should drop the focusVisible option on the next focus", async () => {
    const fv = await loadFresh()
    const { trigger, closeButton } = renderDialog()
    document.body.appendChild(closeButton)
    const onFocusChange = vi.fn()
    const unsubscribe = fv.trackFocusVisible({ onChange: onFocusChange })

    pointerdown(trigger)
    closeButton.focus({ focusVisible: true })
    onFocusChange.mockClear()
    trigger.focus()

    expect(fv.isFocusVisible()).toBe(false)
    expect(onFocusChange).toHaveBeenCalledExactlyOnceWith({ isFocusVisible: false, modality: "pointer" })
    unsubscribe()
  })

  it("should hide focus when focus({ focusVisible: false }) follows keyboard interaction", async () => {
    const fv = await loadFresh()
    fv.trackFocusVisible()
    const { trigger, closeButton } = renderDialog()
    document.body.appendChild(closeButton)

    keydown(trigger, "Tab")
    closeButton.focus({ focusVisible: false })

    expect(fv.getInteractionModality()).toBe("keyboard")
    expect(fv.isFocusVisible()).toBe(false)
  })

  it("should ignore the focusVisible option when the element can't take focus", async () => {
    const fv = await loadFresh()
    fv.trackFocusVisible()
    const { trigger } = renderDialog()
    const unfocusable = document.body.appendChild(document.createElement("div"))

    pointerdown(trigger)
    unfocusable.focus({ focusVisible: true })

    expect(fv.isFocusVisible()).toBe(false)
  })

  it("should not show focus for a lone Alt press", async () => {
    const fv = await loadFresh()
    fv.trackFocusVisible()
    const { trigger } = renderDialog()

    pointerdown(trigger)
    trigger.dispatchEvent(new KeyboardEvent("keydown", { key: "Alt", altKey: true, bubbles: true }))
    trigger.dispatchEvent(new KeyboardEvent("keyup", { key: "Alt", bubbles: true }))

    expect(fv.isFocusVisible()).toBe(false)
  })

  it("should not show focus for a lone AltGraph press", async () => {
    const fv = await loadFresh()
    fv.trackFocusVisible()
    const { trigger } = renderDialog()

    pointerdown(trigger)
    keydown(trigger, "AltGraph")

    expect(fv.isFocusVisible()).toBe(false)
  })

  it("should not show focus for a lone CapsLock press", async () => {
    const fv = await loadFresh()
    fv.trackFocusVisible()
    const { trigger } = renderDialog()

    pointerdown(trigger)
    keydown(trigger, "CapsLock")

    expect(fv.isFocusVisible()).toBe(false)
  })

  it("should keep focus visible when focus({ focusVisible: false }) targets the focused element", async () => {
    const fv = await loadFresh()
    fv.trackFocusVisible()
    const { trigger, closeButton } = renderDialog()
    document.body.appendChild(closeButton)

    pointerdown(trigger)
    closeButton.focus({ focusVisible: true })
    closeButton.focus({ focusVisible: false })

    expect(fv.isFocusVisible()).toBe(true)
  })

  it("should keep focus hidden when focus({ focusVisible: true }) targets the focused element", async () => {
    const fv = await loadFresh()
    fv.trackFocusVisible()
    const { trigger, closeButton } = renderDialog()
    document.body.appendChild(closeButton)

    keydown(trigger, "Tab")
    closeButton.focus({ focusVisible: false })
    closeButton.focus({ focusVisible: true })

    expect(fv.isFocusVisible()).toBe(false)
  })

  it("should show focus when a keydown handler moves focus", async () => {
    const fv = await loadFresh()
    fv.trackFocusVisible()
    const { trigger, closeButton } = renderDialog()
    document.body.appendChild(closeButton)
    pointerdown(trigger)
    trigger.focus()

    trigger.addEventListener("keydown", () => closeButton.focus(), { once: true })
    keydown(trigger, "a")

    expect(document.activeElement).toBe(closeButton)
    expect(fv.isFocusVisible()).toBe(true)
  })

  it("should keep focus hidden when a click handler focuses, blurs and refocuses", async () => {
    const fv = await loadFresh()
    fv.trackFocusVisible()
    const { trigger, closeButton } = renderDialog()
    document.body.appendChild(closeButton)

    pointerdown(trigger)
    trigger.focus()
    closeButton.focus()
    closeButton.blur()
    closeButton.focus()

    expect(fv.isFocusVisible()).toBe(false)
  })

  it("should keep focus hidden when a shortcut follows a click", async () => {
    const fv = await loadFresh()
    fv.trackFocusVisible()
    const { trigger } = renderDialog()

    pointerdown(trigger)
    trigger.focus()
    trigger.dispatchEvent(new KeyboardEvent("keydown", { key: "y", ctrlKey: true, bubbles: true }))

    expect(fv.isFocusVisible()).toBe(false)
  })

  it("should keep focus visible when Control is pressed after keyboard focus", async () => {
    const fv = await loadFresh()
    fv.trackFocusVisible()
    const { trigger } = renderDialog()

    keydown(trigger, "Tab")
    trigger.focus()
    trigger.dispatchEvent(new KeyboardEvent("keydown", { key: "Control", ctrlKey: true, bubbles: true }))
    trigger.dispatchEvent(new KeyboardEvent("keyup", { key: "Control", bubbles: true }))

    expect(fv.isFocusVisible()).toBe(true)
  })

  it("should show focus when arrow keys move focus after a click, even with preventDefault", async () => {
    const fv = await loadFresh()
    fv.trackFocusVisible()
    const { trigger, closeButton } = renderDialog()
    document.body.appendChild(closeButton)

    pointerdown(trigger)
    trigger.focus()
    expect(fv.isFocusVisible()).toBe(false)

    trigger.addEventListener(
      "keydown",
      (event) => {
        event.preventDefault()
        closeButton.focus()
      },
      { once: true },
    )
    trigger.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true, cancelable: true }))

    expect(document.activeElement).toBe(closeButton)
    expect(fv.isFocusVisible()).toBe(true)
  })

  it("should hide focus when a pointer moves focus away from a keyboard-focused element", async () => {
    const fv = await loadFresh()
    fv.trackFocusVisible()
    const { trigger, closeButton } = renderDialog()
    document.body.appendChild(closeButton)

    keydown(trigger, "Tab")
    trigger.focus()
    expect(fv.isFocusVisible()).toBe(true)

    pointerdown(closeButton)
    closeButton.focus()

    expect(fv.isFocusVisible()).toBe(false)
  })

  it("should show focus when an accesskey moves focus after a click", async () => {
    // The browser moves focus for an accesskey, so it skips the patched `focus`
    const browserFocus = HTMLElement.prototype.focus
    const fv = await loadFresh()
    fv.trackFocusVisible()
    const { trigger, closeButton } = renderDialog()
    document.body.appendChild(closeButton)

    pointerdown(trigger)
    trigger.focus()
    trigger.dispatchEvent(new KeyboardEvent("keydown", { key: "x", altKey: true, ctrlKey: true, bubbles: true }))
    browserFocus.call(closeButton)

    expect(document.activeElement).toBe(closeButton)
    expect(fv.isFocusVisible()).toBe(true)
  })

  it("should keep focus hidden when a shortcut handler moves focus by script after a click", async () => {
    const fv = await loadFresh()
    fv.trackFocusVisible()
    const { trigger, closeButton } = renderDialog()
    document.body.appendChild(closeButton)

    pointerdown(trigger)
    trigger.focus()
    trigger.addEventListener("keydown", () => closeButton.focus(), { once: true })
    trigger.dispatchEvent(new KeyboardEvent("keydown", { key: "k", ctrlKey: true, bubbles: true }))

    expect(document.activeElement).toBe(closeButton)
    expect(fv.isFocusVisible()).toBe(false)
  })

  it("should keep focus hidden when focus moves after a shortcut is released", async () => {
    const browserFocus = HTMLElement.prototype.focus
    const fv = await loadFresh()
    fv.trackFocusVisible()
    const { trigger, closeButton } = renderDialog()
    document.body.appendChild(closeButton)

    pointerdown(trigger)
    trigger.focus()
    trigger.dispatchEvent(new KeyboardEvent("keydown", { key: "Tab", ctrlKey: true, bubbles: true }))
    trigger.dispatchEvent(new KeyboardEvent("keyup", { key: "Tab", ctrlKey: true, bubbles: true }))
    browserFocus.call(closeButton)

    expect(fv.isFocusVisible()).toBe(false)
  })

  it("should keep focus hidden when focus returns to the window after a shortcut", async () => {
    const browserFocus = HTMLElement.prototype.focus
    const fv = await loadFresh()
    fv.trackFocusVisible()
    const { trigger, closeButton } = renderDialog()
    document.body.appendChild(closeButton)

    pointerdown(trigger)
    trigger.focus()
    trigger.dispatchEvent(new KeyboardEvent("keydown", { key: "Tab", ctrlKey: true, bubbles: true }))
    window.dispatchEvent(new FocusEvent("blur"))
    browserFocus.call(closeButton)

    expect(fv.isFocusVisible()).toBe(false)
  })

  it("should set up when the prototype's focus cannot be read", () => {
    installStorybookFocus()

    expect(() => trackFocusVisible()).not.toThrow()

    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Tab", bubbles: true }))
    expect(isFocusVisible()).toBe(true)
  })

  it("should keep the prototype's own focus for teardown", () => {
    const original = HTMLElement.prototype.focus

    trackFocusVisible()

    // A bare `focus` reference resolves to the global `window.focus`, which teardown
    // would then install on every element.
    expect(listenerMap.get(window)?.focus).toBe(original)
    expect(listenerMap.get(window)?.focus).not.toBe(window.focus)
  })

  it("should keep the prototype's focus writable when it was an accessor", () => {
    // Storybook's preview defines `focus` as an accessor with a setter. Redefining it as a
    // data property without `writable` makes it read-only, so later assignments throw.
    let current = HTMLElement.prototype.focus
    Object.defineProperty(HTMLElement.prototype, "focus", {
      configurable: true,
      get: () => current,
      set: (next) => {
        current = next
      },
    })

    trackFocusVisible()

    const assignFocus = () => {
      const focus = HTMLElement.prototype.focus
      HTMLElement.prototype.focus = focus
    }
    expect(Object.getOwnPropertyDescriptor(HTMLElement.prototype, "focus")?.writable).toBe(true)
    expect(assignFocus).not.toThrow()

    window.dispatchEvent(new Event("beforeunload"))

    expect(Object.getOwnPropertyDescriptor(HTMLElement.prototype, "focus")?.writable).toBe(true)
    expect(assignFocus).not.toThrow()
  })

  it("should record no focus to restore when the prototype's focus cannot be read", () => {
    Object.defineProperty(HTMLElement.prototype, "focus", {
      configurable: true,
      get() {
        throw new Error("unreadable")
      },
    })

    trackFocusVisible()

    expect(listenerMap.get(window)?.focus).toBeUndefined()
  })

  it("should keep focus rings off when a pointer opens a dialog under Storybook", async () => {
    const fv = await loadFresh()
    installStorybookFocus()
    fv.trackFocusVisible()

    const { trigger, closeButton, open } = renderDialog()
    pointerdown(trigger)
    trigger.focus()
    open()

    expect(document.activeElement).toBe(closeButton)
    expect(fv.getInteractionModality()).toBe("pointer")
    expect(fv.isFocusVisible()).toBe(false)
  })

  it("should keep focus rings on when the keyboard opens a dialog under Storybook", async () => {
    const fv = await loadFresh()
    installStorybookFocus()
    fv.trackFocusVisible()

    const { trigger, closeButton, open } = renderDialog()
    trigger.focus()
    keydown(trigger, "Enter")
    open()

    expect(document.activeElement).toBe(closeButton)
    expect(fv.getInteractionModality()).toBe("keyboard")
    expect(fv.isFocusVisible()).toBe(true)
  })

  it("should restore Storybook's accessor on teardown", () => {
    const accessor = installStorybookFocus()
    trackFocusVisible()

    expect(Object.getOwnPropertyDescriptor(HTMLElement.prototype, "focus")?.value).toBeTypeOf("function")

    window.dispatchEvent(new Event("beforeunload"))

    const restored = Object.getOwnPropertyDescriptor(HTMLElement.prototype, "focus")
    expect(restored?.get).toBe(accessor.get)
    expect(restored?.set).toBe(accessor.set)
  })
})
