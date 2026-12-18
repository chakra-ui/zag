// @vitest-environment jsdom

import { afterEach, beforeEach, describe, expect, test, vi } from "vitest"
import {
  getInteractionModality,
  isFocusVisible,
  listenerMap,
  setInteractionModality,
  trackFocusVisible,
  trackInteractionModality,
} from "../../src/focus-visible"

function focusTarget(target: EventTarget) {
  target.dispatchEvent(new FocusEvent("focus", { bubbles: false }))
}

function pointerDown(target: EventTarget = document) {
  target.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }))
}

function pointerMove(target: EventTarget, clientX: number) {
  target.dispatchEvent(new PointerEvent("pointermove", { bubbles: true, clientX }))
}

function keyDown(key: string, init: KeyboardEventInit = {}) {
  document.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, ...init }))
}

function keyUp(key: string, init: KeyboardEventInit = {}) {
  document.dispatchEvent(new KeyboardEvent("keyup", { key, bubbles: true, ...init }))
}

// Focus the browser moves itself (e.g. accesskey) skips the patched `focus`
function browserFocus(target: HTMLElement) {
  listenerMap.get(window)!.focus!.call(target)
}

describe("focus-visible", () => {
  let button: HTMLButtonElement
  let other: HTMLButtonElement
  let cleanups: VoidFunction[]

  beforeEach(() => {
    button = document.createElement("button")
    button.type = "button"
    other = document.createElement("button")
    other.type = "button"
    document.body.append(button, other)
    cleanups = [trackFocusVisible()]
  })

  afterEach(() => {
    cleanups.splice(0).forEach((fn) => fn())
    document.body.innerHTML = ""
  })

  describe("modality", () => {
    test("pointer down is not focus visible", () => {
      pointerDown(button)
      expect(getInteractionModality()).toBe("pointer")
      expect(isFocusVisible()).toBe(false)
    })

    test("a character key is keyboard focus visible", () => {
      keyDown("Tab")
      expect(getInteractionModality()).toBe("keyboard")
      expect(isFocusVisible()).toBe(true)
    })

    test("modifier-only keys do not switch to keyboard", () => {
      pointerDown(button)
      keyDown("Shift")
      keyDown("Control")
      keyDown("Meta")
      expect(getInteractionModality()).toBe("pointer")
      expect(isFocusVisible()).toBe(false)
    })

    test("a lone Alt, AltGraph or CapsLock press does not switch to keyboard", () => {
      pointerDown(button)
      keyDown("Alt", { altKey: true })
      keyUp("Alt")
      keyDown("AltGraph")
      keyDown("CapsLock")
      expect(getInteractionModality()).toBe("pointer")
      expect(isFocusVisible()).toBe(false)
    })

    test("Control alone keeps a keyboard focus ring", () => {
      keyDown("Tab")
      keyDown("Control", { ctrlKey: true })
      keyUp("Control")
      expect(isFocusVisible()).toBe(true)
    })

    test("ctrl/meta plus a key do not switch to keyboard", () => {
      pointerDown(button)
      keyDown("a", { metaKey: true })
      keyDown("a", { ctrlKey: true })
      expect(getInteractionModality()).toBe("pointer")
    })

    test("setInteractionModality updates getters and subscribers", () => {
      const onChange = vi.fn()
      cleanups.push(trackFocusVisible({ onChange }))
      onChange.mockClear()

      setInteractionModality("keyboard")
      expect(getInteractionModality()).toBe("keyboard")
      expect(isFocusVisible()).toBe(true)
      expect(onChange).toHaveBeenCalledWith({ isFocusVisible: true, modality: "keyboard" })

      setInteractionModality("pointer")
      expect(isFocusVisible()).toBe(false)
    })

    test("trackInteractionModality reports the current modality", () => {
      const onChange = vi.fn()
      pointerDown(button)
      cleanups.push(trackInteractionModality({ onChange }))
      expect(onChange).toHaveBeenCalledWith({ modality: "pointer" })

      onChange.mockClear()
      keyDown("Tab")
      expect(onChange).toHaveBeenLastCalledWith({ modality: "keyboard" })
    })
  })

  describe("trackFocusVisible", () => {
    test("notifies on pointer and keyboard changes", () => {
      const onChange = vi.fn()
      cleanups.push(trackFocusVisible({ onChange }))
      onChange.mockClear()

      pointerDown(button)
      expect(onChange).toHaveBeenCalledWith({ isFocusVisible: false, modality: "pointer" })

      onChange.mockClear()
      keyDown("Tab")
      expect(onChange).toHaveBeenCalledWith({ isFocusVisible: true, modality: "keyboard" })
    })

    test("stops notifying after cleanup", () => {
      const onChange = vi.fn()
      const stop = trackFocusVisible({ onChange })
      onChange.mockClear()
      stop()

      pointerDown(button)
      keyDown("Tab")
      expect(onChange).not.toHaveBeenCalled()
    })

    test("autoFocus reports visible on subscribe even when modality is pointer", () => {
      pointerDown(button)
      const onChange = vi.fn()
      cleanups.push(trackFocusVisible({ autoFocus: true, onChange }))
      expect(onChange).toHaveBeenCalledWith({ isFocusVisible: true, modality: "pointer" })
    })
  })

  describe("pointer movement", () => {
    test("notifies modality subscribers once without changing focus visibility", () => {
      const onModalityChange = vi.fn()
      const onFocusChange = vi.fn()
      cleanups.push(trackInteractionModality({ onChange: onModalityChange }))
      cleanups.push(trackFocusVisible({ onChange: onFocusChange }))
      keyDown("Tab")
      onModalityChange.mockClear()
      onFocusChange.mockClear()

      pointerMove(button, 12)
      pointerMove(button, 24)

      expect(getInteractionModality()).toBe("pointer")
      expect(onModalityChange).toHaveBeenCalledExactlyOnceWith({ modality: "pointer" })
      expect(isFocusVisible()).toBe(true)
      expect(onFocusChange).not.toHaveBeenCalled()

      pointerDown(button)
      expect(onFocusChange).toHaveBeenCalledExactlyOnceWith({ isFocusVisible: false, modality: "pointer" })
    })

    test("keeps the focus ring when script moves focus after a mouse nudge", () => {
      keyDown("Enter")
      pointerMove(button, 12)
      other.focus()

      expect(document.activeElement).toBe(other)
      expect(isFocusVisible()).toBe(true)
    })
  })

  describe("script focus", () => {
    test("a keydown handler that moves focus shows the ring", () => {
      pointerDown(button)
      button.focus()
      document.addEventListener("keydown", () => other.focus(), { once: true })
      keyDown("a")

      expect(document.activeElement).toBe(other)
      expect(isFocusVisible()).toBe(true)
    })

    test("arrow keys with preventDefault that move focus after a click show the ring", () => {
      pointerDown(button)
      button.focus()
      document.addEventListener(
        "keydown",
        (event) => {
          event.preventDefault()
          other.focus()
        },
        { once: true },
      )
      keyDown("ArrowRight", { cancelable: true })

      expect(document.activeElement).toBe(other)
      expect(isFocusVisible()).toBe(true)
    })

    test("focus, blur and refocus after a click keeps the ring hidden", () => {
      pointerDown(button)
      button.focus()
      other.focus()
      other.blur()
      other.focus()

      expect(isFocusVisible()).toBe(false)
    })

    test("pointer moving focus away from a keyboard-focused element hides the ring", () => {
      keyDown("Tab")
      button.focus()
      pointerDown(other)
      other.focus()

      expect(isFocusVisible()).toBe(false)
    })

    test("a shortcut handler that moves focus after a click keeps the ring hidden", () => {
      pointerDown(button)
      button.focus()
      document.addEventListener("keydown", () => other.focus(), { once: true })
      keyDown("k", { ctrlKey: true })

      expect(document.activeElement).toBe(other)
      expect(isFocusVisible()).toBe(false)
    })
  })

  describe("focusVisible option", () => {
    test("focusVisible: true shows the ring after a click", () => {
      const onChange = vi.fn()
      cleanups.push(trackFocusVisible({ onChange }))
      pointerDown(button)
      button.focus()
      onChange.mockClear()

      let visibleDuringFocus: boolean | undefined
      other.addEventListener("focus", () => (visibleDuringFocus = isFocusVisible()), { once: true })
      other.focus({ focusVisible: true })

      expect(visibleDuringFocus).toBe(true)
      expect(isFocusVisible()).toBe(true)
      expect(onChange).toHaveBeenCalledExactlyOnceWith({ isFocusVisible: true, modality: "pointer" })
    })

    test("focusVisible: false hides the ring after keyboard use", () => {
      keyDown("Tab")
      other.focus({ focusVisible: false })

      expect(getInteractionModality()).toBe("keyboard")
      expect(isFocusVisible()).toBe(false)
    })

    test("the option is dropped on the next focus", () => {
      const onChange = vi.fn()
      cleanups.push(trackFocusVisible({ onChange }))
      pointerDown(button)
      other.focus({ focusVisible: true })
      onChange.mockClear()

      button.focus()

      expect(isFocusVisible()).toBe(false)
      expect(onChange).toHaveBeenCalledExactlyOnceWith({ isFocusVisible: false, modality: "pointer" })
    })

    test("the option is ignored when the element can't take focus", () => {
      const unfocusable = document.createElement("div")
      document.body.append(unfocusable)
      pointerDown(button)
      unfocusable.focus({ focusVisible: true })

      expect(isFocusVisible()).toBe(false)
    })

    test("focusVisible: false on the focused element keeps the ring", () => {
      pointerDown(button)
      other.focus({ focusVisible: true })
      other.focus({ focusVisible: false })

      expect(isFocusVisible()).toBe(true)
    })

    test("focusVisible: true on the focused element keeps the ring hidden", () => {
      keyDown("Tab")
      other.focus({ focusVisible: false })
      other.focus({ focusVisible: true })

      expect(isFocusVisible()).toBe(false)
    })
  })

  describe("accesskey", () => {
    test("focus the browser moves during a shortcut shows the ring", () => {
      pointerDown(button)
      button.focus()
      keyDown("x", { altKey: true, ctrlKey: true })
      browserFocus(other)

      expect(document.activeElement).toBe(other)
      expect(isFocusVisible()).toBe(true)
    })

    test("focus after the shortcut is released keeps the ring hidden", () => {
      pointerDown(button)
      button.focus()
      keyDown("Tab", { ctrlKey: true })
      keyUp("Tab", { ctrlKey: true })
      browserFocus(other)

      expect(isFocusVisible()).toBe(false)
    })

    test("focus after the window blurs during a shortcut keeps the ring hidden", () => {
      pointerDown(button)
      button.focus()
      keyDown("Tab", { ctrlKey: true })
      window.dispatchEvent(new Event("blur"))
      browserFocus(other)

      expect(isFocusVisible()).toBe(false)
    })
  })

  describe("virtual focus", () => {
    test("programmatic element.focus does not flip pointer to virtual", () => {
      pointerDown(button)
      button.focus()
      expect(getInteractionModality()).toBe("pointer")
      expect(isFocusVisible()).toBe(false)
    })

    test("untrusted element focus does not become virtual", () => {
      pointerDown(button)
      focusTarget(button)
      focusTarget(button)
      expect(getInteractionModality()).toBe("pointer")
      expect(isFocusVisible()).toBe(false)
    })

    test("document focus does not become virtual", () => {
      pointerDown(button)
      focusTarget(document)
      expect(getInteractionModality()).toBe("pointer")
    })

    test("a virtual click sets virtual modality", () => {
      document.dispatchEvent(new MouseEvent("click", { bubbles: true, detail: 0 }))
      expect(getInteractionModality()).toBe("virtual")
      expect(isFocusVisible()).toBe(true)
    })

    test("a virtual click notifies both subscribers", () => {
      const onModalityChange = vi.fn()
      const onFocusChange = vi.fn()
      cleanups.push(trackInteractionModality({ onChange: onModalityChange }))
      cleanups.push(trackFocusVisible({ onChange: onFocusChange }))
      pointerDown(button)

      document.dispatchEvent(new MouseEvent("click", { bubbles: true, detail: 0 }))

      expect(onModalityChange).toHaveBeenLastCalledWith({ modality: "virtual" })
      expect(onFocusChange).toHaveBeenLastCalledWith({ isFocusVisible: true, modality: "virtual" })
    })
  })

  describe("text input", () => {
    test("arrow keys in a text field do not notify a text-input subscriber", () => {
      const input = document.createElement("input")
      input.type = "text"
      document.body.append(input)
      input.focus()

      const onChange = vi.fn()
      cleanups.push(trackFocusVisible({ isTextInput: true, onChange }))
      onChange.mockClear()

      keyDown("ArrowLeft")
      expect(getInteractionModality()).toBe("keyboard")
      expect(onChange).not.toHaveBeenCalled()

      keyDown("Tab")
      expect(onChange).toHaveBeenCalledWith({ isFocusVisible: true, modality: "keyboard" })
    })

    test("arrow keys are ignored while a text field is focused", () => {
      const input = document.createElement("input")
      input.type = "text"
      document.body.append(input)
      input.focus()

      const onChange = vi.fn()
      cleanups.push(trackFocusVisible({ onChange }))
      onChange.mockClear()

      keyDown("ArrowDown")
      expect(onChange).not.toHaveBeenCalled()

      keyDown("Escape")
      expect(onChange).toHaveBeenCalledWith({ isFocusVisible: true, modality: "keyboard" })
    })

    test("arrow keys in a checkbox still notify", () => {
      const input = document.createElement("input")
      input.type = "checkbox"
      document.body.append(input)
      input.focus()

      const onChange = vi.fn()
      cleanups.push(trackFocusVisible({ onChange }))
      onChange.mockClear()

      keyDown("ArrowLeft")
      expect(onChange).toHaveBeenCalledWith({ isFocusVisible: true, modality: "keyboard" })
    })
  })

  describe("tab return", () => {
    test("window focus after a blur does not switch pointer to virtual", () => {
      pointerDown(button)
      window.dispatchEvent(new Event("blur"))
      focusTarget(window)

      expect(getInteractionModality()).toBe("pointer")
      expect(isFocusVisible()).toBe(false)
    })

    test("window focus after a blur keeps a keyboard focus ring", () => {
      keyDown("Tab")
      window.dispatchEvent(new Event("blur"))
      focusTarget(window)

      expect(getInteractionModality()).toBe("keyboard")
      expect(isFocusVisible()).toBe(true)
    })
  })

  describe("prototype focus", () => {
    test("keeps focus writable when it was an accessor", () => {
      window.dispatchEvent(new Event("beforeunload"))
      const descriptor = Object.getOwnPropertyDescriptor(HTMLElement.prototype, "focus")!

      // Storybook's preview defines `focus` as an accessor with a setter
      let current = HTMLElement.prototype.focus
      Object.defineProperty(HTMLElement.prototype, "focus", {
        configurable: true,
        get: () => current,
        set: (next) => {
          current = next
        },
      })

      const assignFocus = () => {
        const focus = HTMLElement.prototype.focus
        HTMLElement.prototype.focus = focus
      }

      const cleanup = trackFocusVisible()
      expect(Object.getOwnPropertyDescriptor(HTMLElement.prototype, "focus")?.writable).toBe(true)
      expect(assignFocus).not.toThrow()

      cleanup()
      window.dispatchEvent(new Event("beforeunload"))
      expect(Object.getOwnPropertyDescriptor(HTMLElement.prototype, "focus")?.writable).toBe(true)
      expect(assignFocus).not.toThrow()

      Object.defineProperty(HTMLElement.prototype, "focus", descriptor)
    })
  })
})
