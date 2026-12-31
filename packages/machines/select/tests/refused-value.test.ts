// @vitest-environment jsdom

import { startMachine } from "@zag-js/testing/machine"
import { expect, test } from "vitest"
import * as select from "../src"

test("a refused pick keeps the label of a selected item that isn't in the collection", async () => {
  const { act, api, send, setProps } = startMachine({
    machine: select.machine,
    connect: select.connect,
    props: {
      id: "country",
      defaultOpen: true,
      value: ["Togo"],
      collection: select.collection({ items: ["Togo", "Malta"] }),
    },
  })
  await setProps({ collection: select.collection({ items: ["Malta"] }) })
  expect(api().valueAsString).toBe("Togo")

  await act(() => send({ type: "ITEM.CLICK", value: "Malta", src: "item-select" }))
  await act(() => {})
  expect(api().value).toEqual(["Togo"])
  expect(api().valueAsString).toBe("Togo")
})
