// @vitest-environment jsdom

import { mountMachine } from "@zag-js/testing/machine"
import { describe, expect, test } from "vitest"
import { connect } from "../src/checkbox.connect"
import { machine } from "../src/checkbox.machine"
import type { CheckboxProps } from "../src/checkbox.types"

function render(props: Partial<CheckboxProps> = {}) {
  return mountMachine({
    machine,
    connect,
    props: { id: "c", ...props },
    render(bind) {
      const fieldset = document.createElement("fieldset")
      const label = fieldset.appendChild(document.createElement("label"))
      const input = label.appendChild(document.createElement("input"))
      bind(label, (api) => api.getRootProps())
      bind(input, (api) => api.getHiddenInputProps())
      return { root: fieldset, fieldset, label, input }
    },
  })
}

const pointer = (type: string) => new PointerEvent(type, { bubbles: true, button: 0, isPrimary: true })

describe("checkbox / disabled", () => {
  test("doesn't stay hovered after it's disabled and enabled again", async () => {
    const { act, label, setProps } = render()

    await act(() => label.dispatchEvent(pointer("pointermove")))
    expect(label.dataset.hover).toBe("")

    await setProps({ disabled: true })
    expect(label.dataset.hover).toBeUndefined()

    await setProps({ disabled: false })
    expect(label.dataset.hover).toBeUndefined()
  })

  test("doesn't stay hovered when a fieldset disables it", async () => {
    const { act, label, fieldset } = render()

    await act(() => label.dispatchEvent(pointer("pointermove")))
    expect(label.dataset.hover).toBe("")

    await act(() => {
      fieldset.disabled = true
    })
    expect(label.dataset.disabled).toBe("")
    expect(label.dataset.hover).toBeUndefined()
  })

  test("doesn't look pressed when disabled after it mounts", async () => {
    const { act, label, setProps } = render()

    await setProps({ disabled: true })
    await act(() => label.dispatchEvent(pointer("pointerdown")))

    expect(label.dataset.active).toBeUndefined()
  })

  test("looks pressed when enabled after it mounts", async () => {
    const { act, label, setProps } = render({ disabled: true })

    await setProps({ disabled: false })
    await act(() => label.dispatchEvent(pointer("pointerdown")))

    expect(label.dataset.active).toBe("")
  })
})
