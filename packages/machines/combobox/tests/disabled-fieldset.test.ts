// @vitest-environment jsdom

import { mountMachine } from "@zag-js/testing/machine"
import { expect, test } from "vitest"
import * as combobox from "../src"

test("a disabled fieldset disables the input until it's enabled again", async () => {
  const collection = combobox.collection({ items: ["apple", "banana"] })
  const { act, fieldset, input } = mountMachine({
    machine: combobox.machine,
    connect: combobox.connect,
    props: { id: "fruit", name: "fruit", collection },
    render(bind) {
      const root = document.createElement("form")
      const fieldset = root.appendChild(document.createElement("fieldset"))
      const input = fieldset.appendChild(document.createElement("input"))
      bind(input, (api) => api.getInputProps())
      const hiddenInput = fieldset.appendChild(document.createElement("input"))
      bind(hiddenInput, (api) => api.getHiddenInputProps())
      return { root, fieldset, input }
    },
  })
  await act(() => {})

  await act(() => fieldset.setAttribute("disabled", ""))
  await expect.poll(() => input.disabled).toBe(true)

  await act(() => fieldset.removeAttribute("disabled"))
  await expect.poll(() => input.disabled).toBe(false)
})
