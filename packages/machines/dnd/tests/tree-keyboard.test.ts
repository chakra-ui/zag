// @vitest-environment jsdom

import { mountMachine } from "@zag-js/testing/machine"
import { beforeEach, expect, test, vi } from "vitest"
import * as dnd from "../src"

const paths: Record<string, string[]> = {
  src: ["src"],
  app: ["src", "app"],
  index: ["src", "index"],
  readme: ["readme"],
}

beforeEach(() => {
  // Rows without a height count as hidden
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue(new DOMRect(0, 0, 100, 20))
  // jsdom doesn't have it
  HTMLElement.prototype.scrollIntoView = vi.fn()
})

const flatPaths: Record<string, string[]> = { a: ["a"], b: ["b"], c: ["c"] }

function mountTree(props: Partial<dnd.Props>, rows = paths) {
  return mountMachine({
    machine: dnd.machine,
    connect: dnd.connect,
    props: { id: "tree", getValuePath: (value) => rows[value], ...props },
    render(bind) {
      const root = document.createElement("div")
      for (const value of Object.keys(rows)) {
        const row = document.createElement("div")
        bind(row, (api) => api.getDropTargetProps({ value }))
        root.append(row)
      }
      return { root }
    },
  })
}

test("keyboard drag doesn't drop on a folder when dropPlacements leaves it out", async () => {
  const { api, send } = mountTree({
    dropPlacements: ["before", "after"],
    selectedValues: ["app", "index"],
  })
  await send({ type: "KEYBOARD.GRAB", value: "app" })

  await send({ type: "KEYBOARD.TREE_DEPTH", step: -1 })
  expect(api().dropPlacement).toBe("after")

  await send({ type: "KEYBOARD.TREE_DEPTH", step: 1 })
  expect(api().dropPlacement).toBe("after")
})

test("arrow keys reach the gap between rows when only before is allowed", async () => {
  const { api, send } = mountTree({ dropPlacements: ["before"] }, flatPaths)
  await send({ type: "KEYBOARD.GRAB", value: "a" })

  await send({ type: "KEYBOARD.TREE_MOVE", step: 1 })
  expect(api().dropTarget).toBe("c")
  expect(api().dropPlacement).toBe("before")
})

test("an arrow key only checks the drops it passes", async () => {
  const canDrop = vi.fn(() => true)
  const { send } = mountTree({ dropPlacements: ["before", "after", "on"], canDrop })
  await send({ type: "KEYBOARD.GRAB", value: "app" })

  await send({ type: "KEYBOARD.TREE_MOVE", step: 1 })
  expect(canDrop).toHaveBeenCalledTimes(1)
})
