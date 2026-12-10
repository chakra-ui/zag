import { createNormalizer } from "@zag-js/types"
import { describe, expect, test } from "vitest"
import { VanillaMachine } from "../../../frameworks/vanilla/src"
import * as treeView from "../src"

const normalizeProps = createNormalizer((props) => props) as any

const collection = treeView.collection({
  rootNode: {
    value: "root",
    label: "Root",
    children: [
      { value: "src", label: "src", children: [{ value: "src/index.ts", label: "index.ts" }] },
      { value: "package.json", label: "package.json" },
    ],
  },
})

describe("@zag-js/tree-view node checkbox", () => {
  test("is named by its node", () => {
    const service = new VanillaMachine(treeView.machine, { id: "tree", collection })
    service.start()
    const api = treeView.connect(service.service, normalizeProps)

    const folder = collection.findNode("src")!
    const file = collection.findNode("package.json")!

    expect(api.getNodeCheckboxProps({ node: folder, indexPath: [0] })["aria-label"]).toBe("src")
    expect(api.getNodeCheckboxProps({ node: file, indexPath: [1] })["aria-label"]).toBe("package.json")
  })
})
