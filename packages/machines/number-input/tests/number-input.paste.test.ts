// @vitest-environment jsdom

import { startMachine } from "@zag-js/testing/machine"
import { expect, test } from "vitest"
import * as numberInput from "../src"

async function paste(text: string) {
  const machine = startMachine({
    machine: numberInput.machine,
    connect: numberInput.connect,
    props: { id: "amount", formatOptions: { useGrouping: false } },
  })
  await machine.send({ type: "INPUT.FOCUS" })
  await machine.send({ type: "INPUT.CHANGE", value: text, src: "input-paste" })
  await machine.send({ type: "INPUT.BLUR", src: "input-blur" })
  return machine.api()
}

test("reads a correctly grouped paste and shows it ungrouped", async () => {
  const api = await paste("1,234.56")
  expect(api.value).toBe(1234.56)
  expect(api.formattedValue).toBe("1234.56")
})

test("drops a paste whose grouping doesn't match the locale", async () => {
  const api = await paste("12,34.56")
  expect(api.value).toBeNull()
})
