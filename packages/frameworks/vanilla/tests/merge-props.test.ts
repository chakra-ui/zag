import { createMachine } from "@zag-js/core"
import { describe, expect, test, vi } from "vitest"
import { mergeProps, normalizeProps, spreadProps, VanillaMachine } from "../src"

const normalize = normalizeProps.element

const toggleMachine = createMachine<any>({
  initialState() {
    return "closed"
  },
  states: {
    closed: { on: { TOGGLE: { target: "open" } } },
    open: { on: { TOGGLE: { target: "closed" } } },
  },
})

describe("mergeProps", () => {
  test("the machine still reacts when the user adds a camelCase handler", async () => {
    const service = new VanillaMachine(toggleMachine)
    service.start()
    const onClick = vi.fn()
    const button = document.createElement("button")
    const triggerProps = normalize({ onClick: () => service.send({ type: "TOGGLE" }) })
    spreadProps(button, mergeProps(triggerProps, { onClick }))
    button.click()
    await Promise.resolve()
    expect(onClick).toHaveBeenCalledOnce()
    expect(service.state.get()).toBe("open")
    service.stop()
  })

  test("runs the user's camelCase handler first", () => {
    const calls: string[] = []
    const button = document.createElement("button")
    const partProps = normalize({ onClick: () => calls.push("part") })
    spreadProps(button, mergeProps(partProps, { onClick: () => calls.push("user") }))
    button.click()
    expect(calls).toEqual(["user", "part"])
  })

  test("the part sees preventDefault from a camelCase handler", () => {
    const onPartClick = vi.fn((event: { defaultPrevented: boolean }) => event.defaultPrevented)
    const button = document.createElement("button")
    const partProps = normalize({ onClick: onPartClick })
    spreadProps(button, mergeProps(partProps, { onClick: (event: Event) => event.preventDefault() }))
    button.dispatchEvent(new MouseEvent("click", { cancelable: true }))
    expect(onPartClick).toHaveReturnedWith(true)
  })

  test("merges a camelCase handler with a lowercase one", () => {
    const onKeyDown = vi.fn()
    const onkeydown = vi.fn()
    const input = document.createElement("input")
    spreadProps(input, mergeProps<Record<string, any>>({ onKeyDown }, { onkeydown }))
    input.dispatchEvent(new KeyboardEvent("keydown"))
    expect(onKeyDown).toHaveBeenCalledOnce()
    expect(onkeydown).toHaveBeenCalledOnce()
  })

  test("onChange listens for change, not input", () => {
    const onChange = vi.fn()
    const input = document.createElement("input")
    spreadProps(input, mergeProps(normalize({ id: "input" }), { onChange }))
    input.dispatchEvent(new Event("input"))
    expect(onChange).not.toHaveBeenCalled()
    input.dispatchEvent(new Event("change"))
    expect(onChange).toHaveBeenCalledOnce()
  })

  test("skips undefined arguments", () => {
    expect(mergeProps({ id: "button" }, undefined)).toEqual({ id: "button" })
  })
})
