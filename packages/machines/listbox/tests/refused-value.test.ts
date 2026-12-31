// @vitest-environment jsdom

import { startMachine } from "@zag-js/testing/machine"
import { expect, test } from "vitest"
import * as listbox from "../src"

test("a refused pick keeps the label of a selected item that isn't in the collection", async () => {
  const { act, api, send, setProps } = startMachine({
    machine: listbox.machine,
    connect: listbox.connect,
    props: {
      id: "country",
      value: ["Togo"],
      collection: listbox.collection({ items: ["Togo", "Malta"] }),
    },
  })
  await setProps({ collection: listbox.collection({ items: ["Malta"] }) })
  expect(api().valueAsString).toBe("Togo")

  await act(() => send({ type: "ITEM.CLICK", value: "Malta", src: "item-select" }))
  await act(() => {})
  expect(api().value).toEqual(["Togo"])
  expect(api().valueAsString).toBe("Togo")
})
