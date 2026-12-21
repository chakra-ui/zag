// @vitest-environment jsdom

import { trackDismissableBranch, trackDismissableElement } from "@zag-js/dismissable"
import { normalizeProps, spreadProps, VanillaMachine } from "@zag-js/vanilla"
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest"
import { collection } from "../src"
import { connect } from "../src/combobox.connect"
import { machine } from "../src/combobox.machine"
import type { ComboboxProps } from "../src/combobox.types"

let combobox: VanillaMachine<any> | undefined
const cleanups: VoidFunction[] = []

beforeEach(() => {
  // Frames run only when advanced, as on a busy page where they come late
  vi.useFakeTimers({ toFake: ["requestAnimationFrame", "cancelAnimationFrame"] })
})

afterEach(() => {
  cleanups.splice(0).forEach((fn) => fn())
  combobox?.stop()
  combobox = undefined
  vi.runAllTimers()
  vi.useRealTimers()
  document.body.innerHTML = ""
})

function render(props: Partial<ComboboxProps> = {}) {
  const items = collection({ items: ["Alpha", "Beta"] })
  combobox = new VanillaMachine(machine, {
    id: "fruit",
    collection: items,
    defaultValue: ["Alpha"],
    ...props,
  })
  const root = document.body.appendChild(document.createElement("div"))
  const input = root.appendChild(document.createElement("input"))
  const trigger = root.appendChild(document.createElement("button"))
  const clearTrigger = root.appendChild(document.createElement("button"))
  const content = document.body.appendChild(document.createElement("div"))
  const outside = document.body.appendChild(document.createElement("button"))
  const nonFocusable = document.body.appendChild(document.createElement("div"))

  const sync = () => {
    const api = connect(combobox!.service, normalizeProps)
    spreadProps(root, api.getRootProps())
    spreadProps(input, api.getInputProps())
    spreadProps(trigger, api.getTriggerProps())
    spreadProps(clearTrigger, api.getClearTriggerProps())
    spreadProps(content, api.getContentProps())
    input.value = api.inputValue
  }

  content.scrollTo = () => {}
  combobox.subscribe(sync)
  combobox.start()
  sync()

  return { input, trigger, clearTrigger, content, outside, nonFocusable }
}

async function flush() {
  await Promise.resolve()
  await Promise.resolve()
}

async function typeToOpen(input: HTMLInputElement, value = "Bet") {
  input.focus()
  await flush()
  input.value = value
  combobox!.send({ type: "INPUT.CHANGE", value, src: "input-change" })
  await flush()
}

function pointerDown(target: HTMLElement, init: MouseEventInit = {}) {
  const Ctor = typeof PointerEvent === "function" ? PointerEvent : MouseEvent
  const event = new Ctor("pointerdown", { bubbles: true, cancelable: true, ...init })
  target.dispatchEvent(event)
  return event
}

function pointerUp(target: HTMLElement) {
  const Ctor = typeof PointerEvent === "function" ? PointerEvent : MouseEvent
  target.dispatchEvent(new Ctor("pointerup", { bubbles: true, cancelable: true }))
}

function moveFocus(from: HTMLElement, to: HTMLElement | null) {
  from.dispatchEvent(new FocusEvent("focusout", { bubbles: true, relatedTarget: to }))
  if (to) {
    to.focus()
  } else {
    from.blur()
  }
}

describe("combobox / leaving input before the next frame", () => {
  test("tabbing to an outside button closes the list and reverts the input", async () => {
    const onFocusOutside = vi.fn()
    const onInteractOutside = vi.fn()
    const onOpenChange = vi.fn()
    const { input, outside } = render({ onFocusOutside, onInteractOutside, onOpenChange })

    await typeToOpen(input)
    expect(input.getAttribute("aria-expanded")).toBe("true")

    moveFocus(input, outside)
    await flush()

    expect(input.getAttribute("aria-expanded")).toBe("false")
    expect(input.value).toBe("Alpha")
    expect(document.activeElement).toBe(outside)
    expect(onFocusOutside).toHaveBeenCalledTimes(1)
    expect(onInteractOutside).toHaveBeenCalledTimes(1)
    expect(onOpenChange).toHaveBeenLastCalledWith({
      open: false,
      reason: "interact-outside",
      value: ["Alpha"],
    })
  })

  test("pressing a non-focusable outside element calls onPointerDownOutside and closes", async () => {
    const onFocusOutside = vi.fn()
    const onPointerDownOutside = vi.fn()
    const onInteractOutside = vi.fn()
    const { input, nonFocusable } = render({ onFocusOutside, onPointerDownOutside, onInteractOutside })

    await typeToOpen(input)
    const pd = pointerDown(nonFocusable)
    moveFocus(input, null)
    await flush()

    expect(input.getAttribute("aria-expanded")).toBe("false")
    expect(input.value).toBe("Alpha")
    expect(onPointerDownOutside).toHaveBeenCalledTimes(1)
    expect(onPointerDownOutside.mock.calls[0][0].detail.originalEvent).toBe(pd)
    expect(onInteractOutside).toHaveBeenCalledTimes(1)
    expect(onFocusOutside).not.toHaveBeenCalled()
  })

  test("pressing a focusable outside element calls onPointerDownOutside once, not onFocusOutside", async () => {
    const onFocusOutside = vi.fn()
    const onPointerDownOutside = vi.fn()
    const onInteractOutside = vi.fn()
    const { input, outside } = render({ onFocusOutside, onPointerDownOutside, onInteractOutside })

    await typeToOpen(input)
    const pd = pointerDown(outside)
    moveFocus(input, outside)
    await flush()

    expect(input.getAttribute("aria-expanded")).toBe("false")
    expect(input.value).toBe("Alpha")
    expect(onPointerDownOutside).toHaveBeenCalledTimes(1)
    expect(onPointerDownOutside.mock.calls[0][0].detail.originalEvent).toBe(pd)
    expect(onInteractOutside).toHaveBeenCalledTimes(1)
    expect(onFocusOutside).not.toHaveBeenCalled()
  })

  test("preventing onFocusOutside keeps the list open and input value intact", async () => {
    const { input, outside } = render({
      onFocusOutside(event) {
        event.preventDefault()
      },
    })

    await typeToOpen(input)
    moveFocus(input, outside)
    await flush()

    expect(input.getAttribute("aria-expanded")).toBe("true")
    expect(input.value).toBe("Bet")
  })

  test("preventing onPointerDownOutside keeps the list open and skips onFocusOutside", async () => {
    const onFocusOutside = vi.fn()
    const { input, outside } = render({
      onFocusOutside,
      onPointerDownOutside(event) {
        event.preventDefault()
      },
    })

    await typeToOpen(input)
    pointerDown(outside)
    moveFocus(input, outside)
    pointerUp(outside)
    await flush()

    expect(input.getAttribute("aria-expanded")).toBe("true")
    expect(input.value).toBe("Bet")
    expect(onFocusOutside).not.toHaveBeenCalled()
  })

  test("window blur without pointerdown keeps the list open", async () => {
    const onFocusOutside = vi.fn()
    const onPointerDownOutside = vi.fn()
    const { input } = render({ onFocusOutside, onPointerDownOutside })

    await typeToOpen(input)
    moveFocus(input, null)
    await flush()

    expect(input.getAttribute("aria-expanded")).toBe("true")
    expect(input.value).toBe("Bet")
    expect(onFocusOutside).not.toHaveBeenCalled()
    expect(onPointerDownOutside).not.toHaveBeenCalled()
  })

  test("keeps the list open for excluded targets (trigger, clear trigger, branch, nested layer, aria-controls, content rect, detached)", async () => {
    const onFocusOutside = vi.fn()
    const onPointerDownOutside = vi.fn()
    const { input, content, trigger, clearTrigger } = render({ onFocusOutside, onPointerDownOutside })
    const branch = document.body.appendChild(document.createElement("div"))
    const branchChild = branch.appendChild(document.createElement("button"))
    cleanups.push(trackDismissableBranch(branch))

    const controlled = document.body.appendChild(document.createElement("div"))
    controlled.id = "controlled-panel"
    controlled.setAttribute("role", "dialog")
    const controlledBtn = controlled.appendChild(document.createElement("button"))

    const controller = content.appendChild(document.createElement("button"))
    controller.setAttribute("aria-controls", "controlled-panel")
    controller.setAttribute("aria-expanded", "true")

    content.getBoundingClientRect = () =>
      ({
        top: 100,
        left: 100,
        right: 200,
        bottom: 200,
        width: 100,
        height: 100,
        x: 100,
        y: 100,
        toJSON() {},
      }) as DOMRect

    await typeToOpen(input)

    // Nested layer inside content
    const nested = document.body.appendChild(document.createElement("div"))
    const nestedBtn = nested.appendChild(document.createElement("button"))
    cleanups.push(trackDismissableElement(nested, { exclude: [controller], onDismiss: vi.fn() }))
    await flush()

    for (const target of [trigger, clearTrigger, branchChild, nestedBtn, controlledBtn]) {
      pointerDown(target)
      moveFocus(input, target)
      pointerUp(target)
      await flush()
      // Also check pure focus movement without pointerdown
      moveFocus(input, target)
      await flush()
      expect(input.getAttribute("aria-expanded")).toBe("true")
    }

    // Point within content bounding rect
    pointerDown(document.body, { clientX: 150, clientY: 150 })
    pointerUp(document.body)
    await flush()
    expect(input.getAttribute("aria-expanded")).toBe("true")

    // Detached target
    const detached = document.createElement("button")
    input.dispatchEvent(new FocusEvent("focusout", { bubbles: true, relatedTarget: detached }))
    await flush()
    expect(input.getAttribute("aria-expanded")).toBe("true")
    expect(onFocusOutside).not.toHaveBeenCalled()
    expect(onPointerDownOutside).not.toHaveBeenCalled()
  })

  test("closes on Tab when content mounts after opening while frames are held", async () => {
    const items = collection({ items: ["Alpha", "Beta"] })
    combobox = new VanillaMachine(machine, {
      id: "fruit-lazy",
      collection: items,
      defaultValue: ["Alpha"],
    })
    const root = document.body.appendChild(document.createElement("div"))
    const input = root.appendChild(document.createElement("input"))
    const outside = document.body.appendChild(document.createElement("button"))

    const sync = () => {
      const api = connect(combobox!.service, normalizeProps)
      spreadProps(root, api.getRootProps())
      spreadProps(input, api.getInputProps())
      input.value = api.inputValue
    }

    combobox.subscribe(sync)
    combobox.start()
    sync()

    input.focus()
    await flush()
    input.value = "Bet"
    combobox.send({ type: "INPUT.CHANGE", value: "Bet", src: "input-change" })
    await flush()

    // Mount content lazily after INPUT.CHANGE (as Presence or conditional rendering does)
    const content = document.body.appendChild(document.createElement("div"))
    content.scrollTo = () => {}
    spreadProps(content, connect(combobox.service, normalizeProps).getContentProps())
    await flush()

    moveFocus(input, outside)
    await flush()

    expect(input.getAttribute("aria-expanded")).toBe("false")
    expect(input.value).toBe("Alpha")
    expect(document.activeElement).toBe(outside)
  })
})
