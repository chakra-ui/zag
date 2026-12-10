// @vitest-environment jsdom

import { startMachine } from "@zag-js/testing/machine"
import { createNormalizer } from "@zag-js/types"
import { describe, expect, test } from "vitest"
import * as cascadeSelect from "../src"

// Keeps handler names as written (`onClick`), so tests can call them directly
const normalizeProps = createNormalizer((props) => props) as any

const collection = cascadeSelect.collection({
  rootNode: {
    value: "root",
    label: "World",
    children: [
      { value: "africa", label: "Africa" },
      { value: "asia", label: "Asia" },
    ],
  },
})

function setup() {
  const { api, act, service } = startMachine({
    machine: cascadeSelect.machine,
    connect: (service) => cascadeSelect.connect(service, normalizeProps),
    props: { id: "location", collection, defaultOpen: true, defaultValue: [["asia"]] },
  })
  const disableFieldset = () => service.service.context.set("fieldsetDisabled", true)
  const getItemProps = (value: string) => {
    const item = collection.findNode(value)!
    const indexPath = collection.getIndexPath(value)!
    return api().getItemProps({ item, indexPath, value: [value] })
  }
  const clickItem = (value: string) => act(() => getItemProps(value).onClick(new MouseEvent("click")))
  return { api, disableFieldset, getItemProps, clickItem }
}

describe("@zag-js/cascade-select disabled fieldset", () => {
  test("marks items as disabled", () => {
    const { disableFieldset, getItemProps } = setup()
    disableFieldset()
    expect(getItemProps("africa")["aria-disabled"]).toBe("true")
  })

  test("ignores a click on an item", async () => {
    const { api, disableFieldset, clickItem } = setup()
    disableFieldset()
    await clickItem("africa")
    expect(api().value).toEqual([["asia"]])
  })

  test("still selects while the fieldset is enabled", async () => {
    const { api, clickItem } = setup()
    await clickItem("africa")
    expect(api().value).toEqual([["africa"]])
  })
})
