import { describe, expect, test } from "vitest"
import {
  getAccessibleDescription,
  jsonNodeToElement,
  jsonToTree,
  nodeToValue,
  type JsonNode,
  type JsonNodeHastElement,
} from "../src"

const getText = (node: JsonNodeHastElement): string =>
  node.type === "text" ? String(node.value) : node.children.map(getText).join("")

const preview = (value: unknown) => getText(jsonNodeToElement(jsonToTree(value)))

describe("json tree preview", () => {
  test("objects without a prototype", () => {
    const groups = "2026-12".match(/(?<year>\d+)-(?<month>\d+)/)!.groups
    expect(preview(groups)).toBe(preview({ year: "2026", month: "12" }))
    expect(preview({ groups: Object.create(null) })).toBe(preview({ groups: {} }))
  })

  test("invalid dates", () => {
    expect(preview(new Date(NaN))).toBe("Invalid Date")
    expect(preview(new Set([new Date(NaN)]))).toBe("Set(1) { Invalid Date }")
    expect(preview(new Date(0))).toBe("1970-01-01T00:00:00.000Z")
  })

  test("typed arrays and class instances", () => {
    class User {
      name = "Ada"
    }
    expect(preview(new Uint8Array([1, 2]))).toBe("Uint8Array(2) [ 1, 2 ]")
    expect(preview(new User())).toBe('User { name: "Ada" }')
  })
})

describe("json tree description", () => {
  const describeStack = (value: unknown) => getAccessibleDescription(jsonToTree(value).children![0])

  test("a stack property that is not a string", () => {
    expect(describeStack({ stack: 5 })).toBe("stack: 5")
    expect(describeStack({ stack: true })).toBe("stack: true")
  })
})

/** Values shared by more than one node of the tree */
function getSharedValues(data: unknown) {
  const collect = (node: JsonNode): string[] => [nodeToValue(node), ...(node.children ?? []).flatMap(collect)]
  const values = collect(jsonToTree(data))
  return values.filter((value, index) => values.indexOf(value) !== index)
}

describe("json tree entries", () => {
  test("map keys that read the same have their own nodes", () => {
    const objectKeys = new Map([
      [{ id: 1 }, "a"],
      [{ id: 2 }, "b"],
    ])
    const mixedKeys = new Map<unknown, string>([
      [1, "a"],
      ["1", "b"],
    ])
    expect(getSharedValues(objectKeys)).toEqual([])
    expect(getSharedValues(mixedKeys)).toEqual([])
  })

  test("repeated search params have their own nodes", () => {
    expect(getSharedValues(new URLSearchParams("tag=a&tag=b"))).toEqual([])
  })

  test("repeated headers have their own nodes", () => {
    const headers = new Headers()
    headers.append("set-cookie", "a=1")
    headers.append("set-cookie", "b=2")
    expect(getSharedValues(headers)).toEqual([])
  })
})
