// @vitest-environment jsdom

import { mountMachine } from "@zag-js/testing/machine"
import { expect, test } from "vitest"
import * as datePicker from "../src"

test("leaving a month picker's input selects the 1st, like picking the month", async () => {
  const { act, input, service } = mountMachine({
    machine: datePicker.machine,
    connect: datePicker.connect,
    props: {
      id: "date",
      minView: "month",
      locale: "en-US",
      timeZone: "UTC",
      parse: () => datePicker.parse("2026-06-17"),
    },
    render(bind) {
      const root = document.createElement("div")
      const input = root.appendChild(document.createElement("input"))
      bind(input, (api) => api.getInputProps())
      return { root, input }
    },
  })

  await act(() => {
    input.focus()
    input.value = "06/2026"
    input.blur()
  })

  expect(service.context.get("value").map(String)).toEqual(["2026-06-01"])
})
