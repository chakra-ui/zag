// @vitest-environment jsdom

import { createNormalizer } from "@zag-js/types"
import { describe, expect, test, vi } from "vitest"
import { VanillaMachine } from "../../../frameworks/vanilla/src"
import { connect } from "../src/pin-input.connect"
import { machine } from "../src/pin-input.machine"
import type { PinInputProps } from "../src/pin-input.types"

const normalizeProps = createNormalizer((props) => props) as any

function setup(props: Partial<PinInputProps> = {}) {
  const service = new VanillaMachine(machine, { id: "pin", count: 4, ...props })
  service.start()
  const api = () => connect(service.service, normalizeProps)
  const update = (next: Partial<PinInputProps>) => service.updateProps({ id: "pin", count: 4, ...props, ...next })
  return { api, update }
}

/** Runs a call and waits for the machine to handle it */
async function act<T>(fn: () => T): Promise<T> {
  const result = fn()
  await new Promise((resolve) => setTimeout(resolve, 0))
  return result
}

describe("@zag-js/pin-input", () => {
  test("onValueComplete reports the reason of the completing change", async () => {
    const onValueComplete = vi.fn()
    const { api } = setup({ onValueComplete })
    await act(() => api().setValue(["1", "2", "3", "4"]))
    expect(onValueComplete).toHaveBeenCalledWith(expect.objectContaining({ valueAsString: "1234", reason: "script" }))
  })

  test("onValueComplete doesn't fire when the value prop completes the code", async () => {
    const onValueComplete = vi.fn()
    const { update } = setup({ value: ["1", "", "", ""], onValueComplete })
    await act(() => update({ value: ["1", "2", "3", "4"] }))
    expect(onValueComplete).not.toHaveBeenCalled()
  })

  test("onValueComplete fires again when a complete code changes", async () => {
    const onValueComplete = vi.fn()
    const { api } = setup({ onValueComplete })
    await act(() => api().setValue(["1", "2", "3", "4"]))
    await act(() => api().setValue(["1", "2", "3", "5"]))
    expect(onValueComplete).toHaveBeenCalledTimes(2)
    expect(onValueComplete).toHaveBeenLastCalledWith(expect.objectContaining({ valueAsString: "1235" }))
  })

  test("the root is filled once any input has a value", async () => {
    const { api } = setup()
    expect((api().getRootProps() as any)["data-filled"]).toBeUndefined()
    await act(() => api().setValue(["5", "", "", ""]))
    expect((api().getRootProps() as any)["data-filled"]).toBe("")
    expect(api().getRootState().filled).toBe(true)
  })

  test("inputMode follows type unless set", () => {
    expect((setup().api().getInputProps({ index: 0 }) as any).inputMode).toBe("numeric")
    expect((setup({ validationType: "alphanumeric" }).api().getInputProps({ index: 0 }) as any).inputMode).toBe("text")
    expect((setup({ inputMode: "tel" }).api().getInputProps({ index: 0 }) as any).inputMode).toBe("tel")
  })

  test("a form reset reports form-reset", async () => {
    const form = document.createElement("form")
    const hiddenInput = document.createElement("input")
    hiddenInput.id = "pin:hidden"
    form.append(hiddenInput)
    document.body.append(form)

    const onValueChange = vi.fn()
    const { api } = setup({ onValueChange })
    await act(() => api().setValue(["1", "2", "3", "4"]))
    await act(() => form.reset())
    expect(onValueChange).toHaveBeenLastCalledWith(expect.objectContaining({ valueAsString: "", reason: "form-reset" }))
    form.remove()
  })
})
