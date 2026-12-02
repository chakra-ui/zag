// @vitest-environment jsdom

import { createNormalizer } from "@zag-js/types"
import { describe, expect, test } from "vitest"
import { VanillaMachine } from "../../../frameworks/vanilla/src"
import * as cascadeSelect from "../src"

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
  const service = new VanillaMachine(cascadeSelect.machine, {
    id: "location",
    collection,
    defaultOpen: true,
    defaultValue: [["asia"]],
  })
  service.start()
  const api = () => cascadeSelect.connect(service.service, normalizeProps)
  const disableFieldset = () => service.service.context.set("fieldsetDisabled", true)
  const getItemProps = (value: string) => {
    const item = collection.findNode(value)!
    const indexPath = collection.getIndexPath(value)!
    return api().getItemProps({ item, indexPath, value: [value] })
  }
  const clickItem = async (value: string) => {
    getItemProps(value).onClick(new MouseEvent("click"))
    await Promise.resolve()
  }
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
