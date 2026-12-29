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

const deepPaths: Record<string, string[]> = {
  src: ["src"],
  lib: ["src", "lib"],
  a: ["src", "lib", "a"],
  b: ["src", "lib", "b"],
  readme: ["readme"],
}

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

test("arrow keys reach a gap when canDrop only refuses one side of it", async () => {
  const canDrop = vi.fn((details: dnd.CanDropDetails) => details.placement === "before")
  const { api, send } = mountTree({ canDrop }, flatPaths)
  await send({ type: "KEYBOARD.GRAB", value: "a" })

  await send({ type: "KEYBOARD.TREE_MOVE", step: 1 })
  expect(api().dropTarget).toBe("c")
  expect(api().dropPlacement).toBe("before")
})

test("arrow keys stop on an open folder when only on is allowed", async () => {
  const { api, send } = mountTree({ dropPlacements: ["on"] })
  await send({ type: "KEYBOARD.GRAB", value: "readme" })

  await send({ type: "KEYBOARD.TREE_MOVE", step: -1 })
  expect(api().dropTarget).toBe("index")

  await send({ type: "KEYBOARD.TREE_MOVE", step: -1 })
  expect(api().dropTarget).toBe("app")

  await send({ type: "KEYBOARD.TREE_MOVE", step: -1 })
  expect(api().dropTarget).toBe("src")
  expect(api().dropPlacement).toBe("on")
})

test("arrow keys stop on an open folder when canDrop refuses the gap below it", async () => {
  const canDrop = vi.fn((details: dnd.CanDropDetails) => details.target === "src" && details.placement === "on")
  const { api, send } = mountTree({ dropPlacements: ["before", "after", "on"], canDrop })
  await send({ type: "KEYBOARD.GRAB", value: "readme" })

  await send({ type: "KEYBOARD.TREE_MOVE", step: -1 })
  expect(api().dropTarget).toBe("src")
  expect(api().dropPlacement).toBe("on")
})

test("arrow keys don't stop on an open folder when the gap below it is allowed", async () => {
  const canDrop = vi.fn((details: dnd.CanDropDetails) => details.target === "src" || details.target === "app")
  const { api, send } = mountTree({ dropPlacements: ["before", "on"], canDrop })
  await send({ type: "KEYBOARD.GRAB", value: "readme" })

  await send({ type: "KEYBOARD.TREE_MOVE", step: -1 })
  await send({ type: "KEYBOARD.TREE_MOVE", step: -1 })
  expect(api().dropTarget).toBe("app")
  expect(api().dropPlacement).toBe("before")

  await send({ type: "KEYBOARD.TREE_MOVE", step: -1 })
  expect(api().dropTarget).toBe("src")
  expect(api().dropPlacement).toBe("before")
})

test("an arrow key checks the gap below an open folder once", async () => {
  const canDrop = vi.fn(() => true)
  const rows = { a: ["a"], src: ["src"], app: ["src", "app"] }
  const { api, send } = mountTree({ dropPlacements: ["before", "after", "on"], canDrop }, rows)
  await send({ type: "KEYBOARD.GRAB", value: "a" })

  await send({ type: "KEYBOARD.TREE_MOVE", step: 1 })
  expect(api().dropTarget).toBe("app")
  expect(canDrop).toHaveBeenCalledTimes(1)
})

test("arrow keys reach a gap that only allows a shallower level", async () => {
  const { api, send } = mountTree({ dropPlacements: ["before"] })
  await send({ type: "KEYBOARD.GRAB", value: "app" })

  await send({ type: "KEYBOARD.TREE_MOVE", step: 1 })
  expect(api().dropTarget).toBe("readme")
  expect(api().dropPlacement).toBe("before")
})

test("changing the level steps past a level that canDrop refuses", async () => {
  const canDrop = vi.fn((details: dnd.CanDropDetails) => details.target !== "lib")
  const { api, send } = mountTree({ canDrop }, deepPaths)
  await send({ type: "KEYBOARD.GRAB", value: "a" })

  await send({ type: "KEYBOARD.TREE_MOVE", step: 1 })
  expect(api().dropTarget).toBe("b")

  await send({ type: "KEYBOARD.TREE_DEPTH", step: -1 })
  expect(api().dropTarget).toBe("src")
  expect(api().dropPlacement).toBe("after")
})

test("changing the level starts from the level that's shown", async () => {
  const canDrop = vi.fn((details: dnd.CanDropDetails) => details.target !== "b")
  const { api, send } = mountTree({ canDrop }, deepPaths)
  await send({ type: "KEYBOARD.GRAB", value: "a" })

  await send({ type: "KEYBOARD.TREE_MOVE", step: 1 })
  expect(api().dropTarget).toBe("lib")

  await send({ type: "KEYBOARD.TREE_DEPTH", step: -1 })
  expect(api().dropTarget).toBe("src")
})

test("canDrop gets every dragged value", async () => {
  const canDrop = vi.fn(() => true)
  const { send } = mountTree({ canDrop, selectedValues: ["a", "b"] }, flatPaths)
  await send({ type: "KEYBOARD.GRAB", value: "a" })

  await send({ type: "KEYBOARD.TREE_MOVE", step: 1 })
  expect(canDrop).toHaveBeenLastCalledWith({ source: "a", values: ["a", "b"], target: "c", placement: "after" })
})

test("an arrow key only checks the drops it passes", async () => {
  const canDrop = vi.fn(() => true)
  const { send } = mountTree({ dropPlacements: ["before", "after", "on"], canDrop })
  await send({ type: "KEYBOARD.GRAB", value: "app" })

  await send({ type: "KEYBOARD.TREE_MOVE", step: 1 })
  expect(canDrop).toHaveBeenCalledTimes(1)
})
