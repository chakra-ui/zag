// @vitest-environment jsdom

import { VanillaMachine } from "@zag-js/vanilla"
import { describe, expect, onTestFinished, test, vi } from "vitest"
import { machine } from "../src"

const flush = () => new Promise((resolve) => setTimeout(resolve, 0))

function setup() {
  const onFocusChange = vi.fn()
  const service = new VanillaMachine(machine, { id: "s", defaultValue: [50], onFocusChange })
  service.start()
  onTestFinished(() => service.stop())

  const send = async (event: any) => {
    service.send(event)
    await flush()
  }
  const toggleDisabled = async () => {
    service.updateProps({ disabled: true })
    await Promise.resolve()
    service.updateProps({ disabled: false })
    await flush()
  }
  const setDisabled = async (disabled: boolean) => {
    service.updateProps({ disabled })
    await flush()
  }
  return { send, setDisabled, toggleDisabled, onFocusChange, state: service.service.state }
}

describe("slider / disabled while in use", () => {
  test("a focused slider loses focus", async () => {
    const { send, setDisabled, onFocusChange, state } = setup()
    await send({ type: "FOCUS", index: 0 })
    await setDisabled(true)
    expect(state.matches("idle")).toBe(true)
    expect(onFocusChange).toHaveBeenLastCalledWith({ focusedIndex: -1, value: [50] })
  })

  test("a drag ends and the slider loses focus", async () => {
    const { send, setDisabled, onFocusChange, state } = setup()
    await send({ type: "THUMB_POINTER_DOWN", index: 0 })
    await setDisabled(true)
    expect(state.matches("idle")).toBe(true)
    expect(onFocusChange).toHaveBeenLastCalledWith({ focusedIndex: -1, value: [50] })
  })

  test("it can be focused again once enabled", async () => {
    const { send, setDisabled, state } = setup()
    await send({ type: "FOCUS", index: 0 })
    await setDisabled(true)
    await setDisabled(false)
    expect(state.matches("idle")).toBe(true)
    await send({ type: "FOCUS", index: 0 })
    expect(state.matches("focus")).toBe(true)
  })

  test("it loses focus when enabled right away and the browser moved focus", async () => {
    const { send, toggleDisabled, state } = setup()
    await send({ type: "FOCUS", index: 0 })
    await toggleDisabled()
    expect(state.matches("idle")).toBe(true)
  })

  test("a thumb the browser kept focused works again once enabled", async () => {
    const control = document.createElement("div")
    control.id = "slider:s:control"
    const thumb = document.createElement("div")
    thumb.id = "slider:s:thumb:0"
    thumb.setAttribute("role", "slider")
    thumb.tabIndex = 0
    control.append(thumb)
    document.body.append(control)
    onTestFinished(() => control.remove())

    const { send, setDisabled, onFocusChange, state } = setup()
    thumb.focus()
    await send({ type: "FOCUS", index: 0 })
    await setDisabled(true)
    await setDisabled(false)
    expect(state.matches("focus")).toBe(true)
    expect(onFocusChange).toHaveBeenLastCalledWith({ focusedIndex: 0, value: [50] })
  })
})
