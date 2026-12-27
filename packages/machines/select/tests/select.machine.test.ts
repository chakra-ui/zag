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

  test("the opening highlight follows the controlled value until navigation takes over", async () => {
    vi.useFakeTimers({ toFake: ["requestAnimationFrame", "cancelAnimationFrame"] })
    const { api, send, setProps, stop } = setup({ value: ["NG"] })
    try {
      await send({ type: "TRIGGER.CLICK" })
      expect(api().highlightedValue).toBe("NG")

      await setProps({ value: ["GH"] })
      expect(api().highlightedValue).toBe("GH")

      await send({ type: "CONTENT.ARROW_DOWN" })
      expect(api().highlightedValue).toBe("KE")
      await setProps({ value: ["NG"] })
      expect(api().highlightedValue).toBe("KE")
    } finally {
      stop()
      vi.useRealTimers()
    }
  })

  test("the highlight follows a value that arrives after the list has opened", async () => {
    vi.useFakeTimers({ toFake: ["requestAnimationFrame", "cancelAnimationFrame"] })
    const { api, send, setProps, stop } = setup({ value: ["NG"] })
    try {
      await send({ type: "TRIGGER.CLICK" })
      vi.runAllTimers()

      await setProps({ value: ["KE"] })
      expect(api().highlightedValue).toBe("KE")
    } finally {
      stop()
      vi.useRealTimers()
    }
  })

  test("the opening highlight follows items that load after the list opens", async () => {
    const { api, send, setProps } = setup({ collection: collection<{ label: string; value: string }>({ items: [] }) })
    await send({ type: "TRIGGER.FOCUS" })
    await send({ type: "TRIGGER.ENTER", src: "trigger-click" })
    expect(api().highlightedValue).toBeNull()

    await setProps({ collection: countries })
    expect(api().highlightedValue).toBe("NG")
  })

  test("moving the highlight stops it following loaded items", async () => {
    const { api, send, setProps } = setup()
    await send({ type: "TRIGGER.FOCUS" })
    await send({ type: "TRIGGER.ENTER", src: "trigger-click" })
    await send({ type: "CONTENT.ARROW_DOWN" })
    expect(api().highlightedValue).toBe("GH")

    await setProps({ collection: collection({ items: [{ label: "Togo", value: "TG" }, ...countries.items] }) })
    expect(api().highlightedValue).toBe("GH")
  })

  test("a value cleared while opening keeps the highlight where it was", async () => {
    const { api, send, setProps } = setup({ value: ["GH"] })
    await send({ type: "TRIGGER.CLICK" })
    expect(api().highlightedValue).toBe("GH")

    await setProps({ value: [] })
    expect(api().highlightedValue).toBe("GH")
  })

  test("opens on the value that onOpenChange sets as the list opens", async () => {
    vi.useFakeTimers({ toFake: ["requestAnimationFrame", "cancelAnimationFrame"] })
    const onSelect = vi.fn()
    const select = setup({
      value: ["NG"],
      onSelect,
      onOpenChange(details) {
        if (details.open) select.setProps({ value: ["KE"] })
      },
    })
    try {
      await select.send({ type: "TRIGGER.CLICK" })
      await select.act(() => {})
      expect(select.api().highlightedValue).toBe("KE")

      await select.send({ type: "ITEM.CLICK", src: "item-select" })
      expect(onSelect).toHaveBeenLastCalledWith(expect.objectContaining({ value: "KE" }))
    } finally {
      select.stop()
      vi.useRealTimers()
    }
  })

  test("a reopen follows the new value that onOpenChange sets", async () => {
    vi.useFakeTimers({ toFake: ["requestAnimationFrame", "cancelAnimationFrame"] })
    const onSelect = vi.fn()
    const select = setup({
      value: ["NG"],
      onSelect,
      onOpenChange(details) {
        if (!details.open) return
        const next = select.api().value[0] === "KE" ? "GH" : "KE"
        select.setProps({ value: [next] })
      },
    })
    try {
      await select.send({ type: "TRIGGER.CLICK" })
      await select.act(() => {})
      expect(select.api().highlightedValue).toBe("KE")
      vi.runAllTimers()

      await select.send({ type: "CLOSE" })
      await select.send({ type: "TRIGGER.CLICK" })
      await select.act(() => {})
      expect(select.api().highlightedValue).toBe("GH")

      await select.send({ type: "ITEM.CLICK", src: "item-select" })
      expect(onSelect).toHaveBeenLastCalledWith(expect.objectContaining({ value: "GH" }))
    } finally {
      select.stop()
      vi.useRealTimers()
    }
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
