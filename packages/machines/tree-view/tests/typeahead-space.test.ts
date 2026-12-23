// @vitest-environment jsdom

import { createNormalizer } from "@zag-js/types"
import { VanillaMachine } from "@zag-js/vanilla"
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest"
import * as treeView from "../src"

const normalizeProps = createNormalizer((props) => props) as any

const names = ["Alpha", "Budget", "New file", "renovate.json"]

const collection = treeView.collection({
  nodeToValue: (node: any) => node.id,
  nodeToString: (node: any) => node.id,
  rootNode: { id: "ROOT", children: names.map((id) => ({ id })) },
})

let service: VanillaMachine<any> | undefined

const flush = () => Promise.resolve()

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  service?.stop()
  service = undefined
  vi.useRealTimers()
  document.body.innerHTML = ""
})

function setup() {
  service = new VanillaMachine(treeView.machine, { id: "tree", collection })
  service.start()

  const tree = document.createElement("div")
  tree.id = "tree:tree:tree"
  for (const name of names) {
    const item = document.createElement("div")
    item.id = `tree:tree:node:${name}`
    item.dataset.part = "item"
    item.dataset.value = name
    item.tabIndex = -1
    item.textContent = name
    tree.append(item)
  }
  document.body.append(tree)

  return service
}

const itemEl = (name: string) => document.getElementById(`tree:tree:node:${name}`)!

// A framework only re-renders when machine state changes, so each `api` is a snapshot of one render
function render() {
  return treeView.connect(service!.service, normalizeProps)
}

async function press(api: treeView.Api, key: string, on: string) {
  api.getTreeProps().onKeyDown?.({
    key,
    target: itemEl(on),
    defaultPrevented: false,
    preventDefault() {},
    nativeEvent: {},
  } as any)
  await flush()
}

describe("@zag-js/tree-view typeahead and Space", () => {
  test("Space selects the item found by typing once the search has ended", async () => {
    setup()

    await press(render(), "r", "Alpha")
    expect(document.activeElement).toBe(itemEl("renovate.json"))

    // The focus change re-rendered while the search was running
    const api = render()
    vi.advanceTimersByTime(1000)

    await press(api, " ", "renovate.json")
    expect(service!.service.context.get("selectedValue")).toEqual(["renovate.json"])
  })

  test("Space typed during a search continues the search", async () => {
    setup()

    // Nothing re-renders while typing: the focus stays on the matched item
    const api = render()
    for (const key of ["n", "e", "w", " "]) {
      await press(api, key, "New file")
    }

    expect(service!.service.context.get("selectedValue")).toEqual([])
  })
})
