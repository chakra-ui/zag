import { expect, test } from "vitest"
import { jsonToTree, keyPathToId, nodeToValue, type JsonNode } from "../src"

const flatten = (node: JsonNode): JsonNode[] => [node, ...(node.children ?? []).flatMap(flatten)]

const headers = new Headers()
headers.append("set-cookie", "a=1")
headers.append("set-cookie", "b=2")

test.each([
  ["a map with object keys", new Map([[{ id: 1 }, "a"] as const, [{ id: 2 }, "b"] as const])],
  ["a map with 1 and '1'", new Map<unknown, string>([[1, "a"] as const, ["1", "b"] as const])],
  ["repeated search params", new URLSearchParams("tag=a&tag=b")],
  ["repeated headers", headers],
])("every node of %s has its own value", (_, data) => {
  const values = flatten(jsonToTree(data)).map(nodeToValue)
  expect(new Set(values).size).toBe(values.length)
})

test("the key and value of an entry sit under its path", () => {
  const [entries] = jsonToTree(new Map([["name", "Ada"]])).children!
  const [entry] = entries.children!
  expect(keyPathToId(entry.keyPath)).toBe("$.[[Entries]].0")
  expect(entry.children!.map((node) => keyPathToId(node.keyPath))).toEqual([
    "$.[[Entries]].0.key",
    "$.[[Entries]].0.value",
  ])
})
