// @vitest-environment jsdom

import { mountMachine } from "@zag-js/testing/machine"
import { expect, test, vi } from "vitest"
import * as autocomplete from "../src"

function setup(props: Partial<autocomplete.Props> = {}) {
  return mountMachine({
    machine: autocomplete.machine,
    connect: autocomplete.connect,
    props: { id: "ac", collection: autocomplete.collection({ items: ["Canada", "Chad"] }), ...props },
    render(bind) {
      const form = document.createElement("form")
      const input = document.createElement("input")
      bind(input, (api) => api.getInputProps())
      form.append(input)
      return { root: form, form, input }
    },
  })
}

test("a form reset restores the default value", async () => {
  const { form, input, api, act } = setup({ defaultValue: "Chad" })
  await act(() => api().setValue("Canada"))
  await act(() => form.reset())

  expect(api().value).toBe("Chad")
  await vi.waitFor(() => expect(input.value).toBe("Chad"))
})

test("a prevented form reset keeps the text", async () => {
  const { form, api, act } = setup({ defaultValue: "Chad" })
  form.addEventListener("reset", (event) => event.preventDefault(), { capture: true })
  await act(() => api().setValue("Canada"))
  await act(() => form.reset())

  expect(api().value).toBe("Canada")
})
