// @vitest-environment jsdom

import { mountMachine } from "@zag-js/testing/machine"
import { describe, expect, test, vi } from "vitest"
import { connect } from "../src/checkbox.connect"
import { machine } from "../src/checkbox.machine"
import type { CheckboxProps } from "../src/checkbox.types"

function render(props: Partial<CheckboxProps>) {
  return mountMachine({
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
}

const submitted = (form: HTMLFormElement) => new FormData(form).getAll("choice")

describe("checkbox / controlled hidden input", () => {
  test("stays unchecked when the parent rejects a toggle", async () => {
    const onCheckedChange = vi.fn()
    const { act, form, input } = render({ checked: false, onCheckedChange })

    await act(() => input.click())

    expect(onCheckedChange).toHaveBeenCalledWith({ checked: true })
    expect(input.checked).toBe(false)
    expect(submitted(form)).toEqual([])
  })

  test("keeps the value the parent accepts", async () => {
    const { act, form, input, setProps } = render({
      checked: false,
      onCheckedChange({ checked }) {
        setProps({ checked })
      },
    })

    await act(() => input.click())

    expect(input.checked).toBe(true)
    expect(submitted(form)).toEqual(["yes"])
  })

  test("stays checked when the parent rejects an uncheck", async () => {
    const { act, form, input } = render({ checked: true })

    await act(() => input.click())

    expect(input.checked).toBe(true)
    expect(submitted(form)).toEqual(["yes"])
  })

  test("stays indeterminate when the parent rejects a toggle", async () => {
    const { act, input } = render({ checked: "indeterminate" })

    await act(() => input.click())

    expect(input.checked).toBe(false)
    expect(input.indeterminate).toBe(true)
  })
})

describe("checkbox / uncontrolled hidden input", () => {
  test("follows the toggle", async () => {
    const onCheckedChange = vi.fn()
    const { act, form, input } = render({ onCheckedChange })

    await act(() => input.click())

    expect(onCheckedChange).toHaveBeenCalledWith({ checked: true })
    expect(input.checked).toBe(true)
    expect(submitted(form)).toEqual(["yes"])
  })
})
