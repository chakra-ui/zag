// @vitest-environment jsdom

import { startMachine } from "@zag-js/testing/machine"
import { describe, expect, test, vi } from "vitest"
import { connect } from "../src/pin-input.connect"
import { machine } from "../src/pin-input.machine"
import type { PinInputProps } from "../src/pin-input.types"

function setup(props: Partial<PinInputProps> = {}) {
  return startMachine({ machine, connect, props: { id: "pin", count: 4, ...props } })
}

describe("@zag-js/pin-input", () => {
  test("onValueComplete reports the reason of the completing change", async () => {
    const onValueComplete = vi.fn()
    const { api, act } = setup({ onValueComplete })
    await act(() => api().setValue(["1", "2", "3", "4"]))
    expect(onValueComplete).toHaveBeenCalledWith(expect.objectContaining({ valueAsString: "1234", reason: "script" }))
  })

  test("onValueComplete doesn't fire when the value prop completes the code", async () => {
    const onValueComplete = vi.fn()
    const { setProps } = setup({ value: ["1", "", "", ""], onValueComplete })
    await setProps({ value: ["1", "2", "3", "4"] })
    expect(onValueComplete).not.toHaveBeenCalled()
  })

  test("onValueComplete fires again when a complete code changes", async () => {
    const onValueComplete = vi.fn()
    const { api, act } = setup({ onValueComplete })
    await act(() => api().setValue(["1", "2", "3", "4"]))
    await act(() => api().setValue(["1", "2", "3", "5"]))
    expect(onValueComplete).toHaveBeenCalledTimes(2)
    expect(onValueComplete).toHaveBeenLastCalledWith(expect.objectContaining({ valueAsString: "1235" }))
  })

  test("the root is filled once any input has a value", async () => {
    const { api, act } = setup()
    expect((api().getRootProps() as any)["data-filled"]).toBeUndefined()
    await act(() => api().setValue(["5", "", "", ""]))
    expect((api().getRootProps() as any)["data-filled"]).toBe("")
    expect(api().getRootState().filled).toBe(true)
  })

  test("inputMode follows type unless set", () => {
    expect((setup().api().getInputProps({ index: 0 }) as any).inputmode).toBe("numeric")
    expect((setup({ validationType: "alphanumeric" }).api().getInputProps({ index: 0 }) as any).inputmode).toBe("text")
    expect((setup({ inputMode: "tel" }).api().getInputProps({ index: 0 }) as any).inputmode).toBe("tel")
  })

  test("focus moves back to the first empty input when the value shrinks", async () => {
    const { send, setProps, service } = setup({ value: ["1", "2", "3", ""] })
    await send({ type: "INPUT.FOCUS", index: 3 })
    expect(service.context.get("focusedIndex")).toBe(3)
    await setProps({ value: ["1", "", "", ""] })
    expect(service.context.get("focusedIndex")).toBe(1)
  })

  test("a form reset reports form-reset", async () => {
    const form = document.createElement("form")
    const hiddenInput = document.createElement("input")
    hiddenInput.setAttribute("data-pin-input-hidden-input", "pin")
    form.append(hiddenInput)
    document.body.append(form)

    const onValueChange = vi.fn()
    const { api, act } = setup({ onValueChange })
    await act(() => api().setValue(["1", "2", "3", "4"]))
    await act(() => form.reset())
    expect(onValueChange).toHaveBeenLastCalledWith(expect.objectContaining({ valueAsString: "", reason: "form-reset" }))
    form.remove()
  })
})
