// @vitest-environment jsdom

import { mountMachine } from "@zag-js/testing/machine"
import { describe, expect, test, vi } from "vitest"
import { connect } from "../src/toggle.connect"
import { machine } from "../src/toggle.machine"
import type { ToggleProps } from "../src/toggle.types"

function render(props: Partial<ToggleProps>) {
  return mountMachine({
    machine,
    connect,
    props: { id: "bold", ...props },
    render(bind) {
      const button = document.createElement("button")
      const indicator = button.appendChild(document.createElement("span"))
      bind(button, (api) => api.getRootProps())
      bind(indicator, (api) => api.getIndicatorProps())
      return { root: button, button, indicator }
    },
  })
}

describe("toggle / mixed", () => {
  test("shows a mixed toggle as partly pressed", () => {
    const { api, button, indicator } = render({ defaultPressed: "mixed" })

    expect(api().pressed).toBe(false)
    expect(api().mixed).toBe(true)
    expect(button.getAttribute("aria-pressed")).toBe("mixed")
    expect(button.hasAttribute("data-mixed")).toBe(true)
    expect(button.hasAttribute("data-pressed")).toBe(false)
    expect(indicator.hasAttribute("data-mixed")).toBe(true)
  })

  test("a press makes a mixed toggle pressed", async () => {
    const onPressedChange = vi.fn()
    const { act, api, button } = render({ defaultPressed: "mixed", onPressedChange })

    await act(() => button.click())

    expect(onPressedChange).toHaveBeenCalledWith({ pressed: true })
    expect(api().pressed).toBe(true)
    expect(api().mixed).toBe(false)
    expect(button.getAttribute("aria-pressed")).toBe("true")
    expect(button.hasAttribute("data-mixed")).toBe(false)
    expect(button.hasAttribute("data-pressed")).toBe(true)
  })

  test("a press never makes the toggle mixed again", async () => {
    const { act, api, button } = render({ defaultPressed: "mixed" })

    await act(() => button.click())
    await act(() => button.click())

    expect(api().pressed).toBe(false)
    expect(api().mixed).toBe(false)
    expect(button.getAttribute("aria-pressed")).toBe("false")
  })

  test("stays mixed while the controlled value is mixed", async () => {
    const onPressedChange = vi.fn()
    const { act, api, button } = render({ pressed: "mixed", onPressedChange })

    await act(() => button.click())

    expect(onPressedChange).toHaveBeenCalledWith({ pressed: true })
    expect(api().mixed).toBe(true)
    expect(button.getAttribute("aria-pressed")).toBe("mixed")
  })

  test("follows the controlled value into and out of mixed", async () => {
    const { api, button, setProps } = render({ pressed: true })

    await setProps({ pressed: "mixed" })
    expect(api().mixed).toBe(true)
    expect(button.getAttribute("aria-pressed")).toBe("mixed")

    await setProps({ pressed: false })
    expect(api().mixed).toBe(false)
    expect(button.getAttribute("aria-pressed")).toBe("false")
  })
})
