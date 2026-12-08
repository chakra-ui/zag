// @vitest-environment jsdom
// jsdom only supplies `document` for the machine's own DOM lookups; the tests render nothing

import { startMachine } from "@zag-js/testing/machine"
import { describe, expect, test, vi } from "vitest"
import { collection, connect, machine, type Props } from "../src"

// Pure machine tests: events in, state and callbacks out. No DOM; DOM behavior is covered in e2e/select.e2e.ts

const countries = collection({
  items: [
    { label: "Nigeria", value: "NG" },
    { label: "Ghana", value: "GH" },
    { label: "Kenya", value: "KE" },
  ],
})

function setup(props: Partial<Props> = {}) {
  return startMachine({ machine, connect, props: { id: "select", collection: countries, ...props } })
}

describe("select machine / open state", () => {
  test("setOpen opens and reports the script reason", async () => {
    const onOpenChange = vi.fn()
    const { api, act } = setup({ onOpenChange })

    await act(() => api().setOpen(true))

    expect(api().open).toBe(true)
    expect(onOpenChange).toHaveBeenLastCalledWith(expect.objectContaining({ open: true, reason: "script" }))
  })

  test("a controlled select asks to open and stays closed", async () => {
    const onOpenChange = vi.fn()
    const { api, send } = setup({ open: false, onOpenChange })

    await send({ type: "TRIGGER.CLICK" })

    expect(onOpenChange).toHaveBeenLastCalledWith(expect.objectContaining({ open: true }))
    expect(api().open).toBe(false)
  })
})

describe("select machine / value", () => {
  test("selectValue sets the value and its text", async () => {
    const onValueChange = vi.fn()
    const { api, act } = setup({ onValueChange })

    await act(() => api().selectValue("GH"))

    expect(api().value).toEqual(["GH"])
    expect(api().valueAsString).toBe("Ghana")
    expect(onValueChange).toHaveBeenLastCalledWith(expect.objectContaining({ value: ["GH"], reason: "script" }))
  })

  test("a multiple select adds each picked value", async () => {
    const { api, act } = setup({ multiple: true })

    await act(() => api().selectValue("NG"))
    await act(() => api().selectValue("GH"))

    expect(api().value).toEqual(["NG", "GH"])
    expect(api().valueAsString).toBe("Nigeria, Ghana")
  })

  test("clearValue empties the value", async () => {
    const { api, act } = setup({ defaultValue: ["NG"] })

    await act(() => api().clearValue())

    expect(api().value).toEqual([])
    expect(api().empty).toBe(true)
  })

  test("a controlled value only changes when the parent accepts it", async () => {
    const onValueChange = vi.fn()
    const { api, act } = setup({ value: ["NG"], onValueChange })

    await act(() => api().selectValue("GH"))

    expect(onValueChange).toHaveBeenLastCalledWith(expect.objectContaining({ value: ["GH"] }))
    expect(api().value).toEqual(["NG"])
  })
})
