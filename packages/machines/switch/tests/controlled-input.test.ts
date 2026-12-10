// @vitest-environment jsdom

import { mountMachine } from "@zag-js/testing/machine"
import { describe, expect, test, vi } from "vitest"
import { connect } from "../src/switch.connect"
import { machine } from "../src/switch.machine"
import type { SwitchProps } from "../src/switch.types"

function render(props: Partial<SwitchProps>) {
  const view = mountMachine({
    machine,
    connect: (service, normalize) => connect(service, normalize),
    props: { id: "c", name: "choice", value: "yes", ...props },
    render(bind) {
      const form = document.createElement("form")
      const input = form.appendChild(document.createElement("input"))
      bind(input, (api) => api.getHiddenInputProps())
      return { root: form, form, input }
    },
  })
  const submitted = () => new FormData(view.form).getAll("choice")
  return { ...view, submitted }
}

describe("switch / controlled hidden input", () => {
  test("stays unchecked when the parent rejects a toggle", async () => {
    const onCheckedChange = vi.fn()
    const { input, act, submitted } = render({ checked: false, onCheckedChange })

    await act(() => input.click())

    expect(onCheckedChange).toHaveBeenCalledWith({ checked: true })
    expect(input.checked).toBe(false)
    expect(submitted()).toEqual([])
  })

  test("keeps the value the parent accepts", async () => {
    const { input, act, submitted, setProps } = render({
      checked: false,
      onCheckedChange({ checked }) {
        setProps({ checked })
      },
    })

    await act(() => input.click())

    expect(input.checked).toBe(true)
    expect(submitted()).toEqual(["yes"])
  })

  test("stays checked when the parent rejects an uncheck", async () => {
    const { input, act, submitted } = render({ checked: true })

    await act(() => input.click())

    expect(input.checked).toBe(true)
    expect(submitted()).toEqual(["yes"])
  })
})

describe("switch / uncontrolled hidden input", () => {
  test("follows the toggle", async () => {
    const onCheckedChange = vi.fn()
    const { input, act, submitted } = render({ onCheckedChange })

    await act(() => input.click())

    expect(onCheckedChange).toHaveBeenCalledWith({ checked: true })
    expect(input.checked).toBe(true)
    expect(submitted()).toEqual(["yes"])
  })
})
