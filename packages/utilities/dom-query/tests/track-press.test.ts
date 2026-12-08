// @vitest-environment jsdom

import { afterEach, describe, expect, test, vi } from "vitest"
import { trackPress } from "../src/press"

afterEach(() => {
  document.body.innerHTML = ""
})

function pointer(type: string, target: EventTarget, pointerId = 1) {
  const event = new MouseEvent(type, { bubbles: true, cancelable: true })
  Object.defineProperty(event, "pointerId", { value: pointerId })
  Object.defineProperty(event, "pointerType", { value: "mouse" })
  target.dispatchEvent(event)
}

function key(type: string, target: EventTarget, init: KeyboardEventInit = {}) {
  target.dispatchEvent(new KeyboardEvent(type, { key: " ", bubbles: true, ...init }))
}

function setup() {
  const root = document.createElement("label")
  const input = document.createElement("input")
  const outside = document.createElement("button")
  root.append(input)
  document.body.append(root, outside)

  const onPress = vi.fn()
  const onPressStart = vi.fn()
  const onPressEnd = vi.fn()
  const cleanup = trackPress({
    pointerNode: root,
    keyboardNode: input,
    isValidKey: (event) => event.key === " ",
    onPress,
    onPressStart,
    onPressEnd,
  })
  return { root, input, outside, onPress, onPressStart, onPressEnd, cleanup }
}

describe("trackPress / keyboard", () => {
  test("starts a key press once after focusing again", () => {
    const { input, onPressStart, onPressEnd } = setup()
    input.focus()
    input.blur()
    input.focus()

    key("keydown", input)
    expect(onPressStart).toHaveBeenCalledTimes(1)
    expect(onPressEnd).not.toHaveBeenCalled()
  })

  test("ignores key auto-repeat", () => {
    const { input, onPressStart } = setup()
    input.focus()
    key("keydown", input)
    key("keydown", input, { repeat: true })
    key("keydown", input, { repeat: true })
    expect(onPressStart).toHaveBeenCalledTimes(1)
  })

  test("ends, then presses, on key up", () => {
    const { input, onPress, onPressEnd } = setup()
    input.focus()
    key("keydown", input)
    key("keyup", input)
    expect(onPressEnd).toHaveBeenCalledTimes(1)
    expect(onPress).toHaveBeenCalledTimes(1)
    expect(onPressEnd.mock.invocationCallOrder[0]).toBeLessThan(onPress.mock.invocationCallOrder[0])
  })

  test("reports the key event and a keyboard pointer type", () => {
    const { input, onPressStart } = setup()
    input.focus()
    key("keydown", input)
    const details = onPressStart.mock.calls[0][0]
    expect(details.pointerType).toBe("keyboard")
    expect(details.event).toBeInstanceOf(KeyboardEvent)
  })

  test("ends a key press once on blur", () => {
    const { input, onPress, onPressEnd } = setup()
    input.focus()
    input.blur()
    input.focus()
    key("keydown", input)
    input.blur()
    expect(onPressEnd).toHaveBeenCalledTimes(1)

    key("keyup", input)
    expect(onPress).not.toHaveBeenCalled()
  })

  test("cleanup removes the key listeners", () => {
    const { input, onPressStart, onPressEnd, cleanup } = setup()
    input.focus()
    input.blur()
    input.focus()
    cleanup()

    key("keydown", input)
    input.blur()
    expect(onPressStart).not.toHaveBeenCalled()
    expect(onPressEnd).not.toHaveBeenCalled()
  })
})

describe("trackPress / pointer", () => {
  test("ends, then presses, when released on the element", () => {
    const { root, onPress, onPressStart, onPressEnd } = setup()
    pointer("pointerdown", root)
    pointer("pointerup", root)
    expect(onPressStart).toHaveBeenCalledTimes(1)
    expect(onPressEnd).toHaveBeenCalledTimes(1)
    expect(onPress).toHaveBeenCalledTimes(1)
    expect(onPressEnd.mock.invocationCallOrder[0]).toBeLessThan(onPress.mock.invocationCallOrder[0])
  })

  test("ends when released off the element", () => {
    const { root, outside, onPress, onPressEnd } = setup()
    pointer("pointerdown", root)
    pointer("pointerup", outside)
    expect(onPress).not.toHaveBeenCalled()
    expect(onPressEnd).toHaveBeenCalledTimes(1)
  })

  test("ignores another pointer's release", () => {
    const { root, onPress } = setup()
    pointer("pointerdown", root, 1)
    pointer("pointerup", root, 2)
    expect(onPress).not.toHaveBeenCalled()

    pointer("pointerup", root, 1)
    expect(onPress).toHaveBeenCalledTimes(1)
  })

  test("ignores a cancel after the release", () => {
    const { root, onPressEnd } = setup()
    pointer("pointerdown", root)
    pointer("pointerup", root)
    pointer("pointercancel", root)
    expect(onPressEnd).toHaveBeenCalledTimes(1)
  })

  test("ends without pressing when cancelled", () => {
    const { root, onPress, onPressEnd } = setup()
    pointer("pointerdown", root)
    pointer("pointercancel", root)
    expect(onPressEnd).toHaveBeenCalledTimes(1)
    expect(onPress).not.toHaveBeenCalled()
  })

  test("cleanup removes the pointer listeners", () => {
    const { root, onPress, onPressStart, onPressEnd, cleanup } = setup()
    pointer("pointerdown", root)
    cleanup()
    pointer("pointerup", root)
    pointer("pointercancel", root)
    pointer("pointerdown", root)
    expect(onPressStart).toHaveBeenCalledTimes(1)
    expect(onPress).not.toHaveBeenCalled()
    expect(onPressEnd).not.toHaveBeenCalled()
  })
})
