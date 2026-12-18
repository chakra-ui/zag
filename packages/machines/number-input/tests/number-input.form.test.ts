// @vitest-environment jsdom

import { normalizeProps, spreadProps, VanillaMachine } from "@zag-js/vanilla"
import { afterEach, expect, test } from "vitest"
import { connect } from "../src/number-input.connect"
import { machine } from "../src/number-input.machine"

afterEach(() => {
  document.body.innerHTML = ""
})

test("both inputs belong to the form named by `form`, not the one around them", () => {
  document.body.innerHTML = `<form id="search"></form><form id="checkout"></form>`
  const search = document.getElementById("search")!

  const service = new VanillaMachine(machine, { id: "quantity", form: "checkout", required: true })
  service.start()
  const api = connect(service.service, normalizeProps)

  const input = document.createElement("input")
  const hiddenInput = document.createElement("input")
  spreadProps(input, api.getInputProps())
  spreadProps(hiddenInput, api.getHiddenInputProps())
  search.append(input, hiddenInput)

  expect(input.form?.id).toBe("checkout")
  expect(hiddenInput.form?.id).toBe("checkout")

  service.stop()
})
