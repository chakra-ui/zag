// @vitest-environment jsdom

import { startMachine } from "@zag-js/testing/machine"
import { expect, test } from "vitest"
import * as cascadeSelect from "../src"

const collection = cascadeSelect.collection({
  rootNode: { value: "root", label: "World", children: [{ value: "asia", label: "Asia" }] },
})

test("a partial positioning keeps the default placement and gutter", () => {
  const { service } = startMachine({
    machine: cascadeSelect.machine,
    connect: cascadeSelect.connect,
    props: { id: "location", collection, positioning: { sameWidth: true } },
  })

  expect(service.prop("positioning")).toMatchObject({ placement: "bottom-start", gutter: 8, sameWidth: true })
})
