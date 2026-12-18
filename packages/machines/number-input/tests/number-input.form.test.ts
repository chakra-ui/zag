// @vitest-environment jsdom

import { mountMachine } from "@zag-js/testing/machine"
import { expect, test } from "vitest"
import { connect } from "../src/number-input.connect"
import { machine } from "../src/number-input.machine"

test("both inputs belong to the form named by `form`, not the one around them", () => {
  const { input, hiddenInput } = mountMachine({
    machine,
    connect,
    props: { id: "quantity", form: "checkout", required: true },
    render(bind) {
      const root = document.createElement("div")
      const search = root.appendChild(document.createElement("form"))
      search.id = "search"
      root.appendChild(document.createElement("form")).id = "checkout"

      const input = search.appendChild(document.createElement("input"))
      const hiddenInput = search.appendChild(document.createElement("input"))
      bind(input, (api) => api.getInputProps())
      bind(hiddenInput, (api) => api.getHiddenInputProps())
      return { root, input, hiddenInput }
    },
  })

  expect(input.form?.id).toBe("checkout")
  expect(hiddenInput.form?.id).toBe("checkout")
})
