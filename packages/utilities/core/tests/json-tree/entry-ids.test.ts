import { describe, expect, test } from "vitest"
import { jsonToTree, nodeToValue, type JsonNode } from "../../src/json-tree"

/** The id of the value node of each entry, by the value it shows */
function valueIds(data: unknown) {
  const entries = jsonToTree(data).children!.find((node) => node.keyPath.at(-1) === "[[Entries]]")!
  return Object.fromEntries(
    entries.children!.map(({ children }) => [String(children![1].value), nodeToValue(children![1])]),
  )
}

function allIds(node: JsonNode): string[] {
  return [nodeToValue(node), ...(node.children ?? []).flatMap(allIds)]
}

describe("json tree / entry ids", () => {
  test("a map entry keeps its id when another is deleted", () => {
    const data = new Map([
      ["a", "first"],
      ["b", "second"],
    ])
    const before = valueIds(data)
    data.delete("a")
    expect(valueIds(data).second).toBe(before.second)
    expect(valueIds(data).second).not.toBe(before.first)
  })

  test("map entries keep their ids when reordered", () => {
    const before = valueIds(
      new Map([
        ["a", "first"],
        ["b", "second"],
      ]),
    )
    const after = valueIds(
      new Map([
        ["b", "second"],
        ["a", "first"],
      ]),
    )
    expect(after).toEqual(before)
  })

  test("search params and headers keep their ids when another is deleted", () => {
    const params = new URLSearchParams("a=first&b=second")
    const paramsBefore = valueIds(params)
    params.delete("a")
    expect(valueIds(params).second).toBe(paramsBefore.second)

    const headers = new Headers({ a: "first", b: "second" })
    const headersBefore = valueIds(headers)
    headers.delete("a")
    expect(valueIds(headers).second).toBe(headersBefore.second)
  })

  test("keys that read the same have their own ids", () => {
    const object = {}
    const data = new Map<unknown, unknown>([
      [1, "number"],
      ["1", "string"],
      [{}, "object"],
      [object, "other object"],
      ["1 (number)", "lookalike"],
    ])
    const ids = allIds(jsonToTree(data))
    expect(new Set(ids).size).toBe(ids.length)

    const params = allIds(jsonToTree(new URLSearchParams("a=1&a=2&a=3")))
    expect(new Set(params).size).toBe(params.length)
  })

  test("a string key keeps its id when a key that reads the same is deleted", () => {
    const data = new Map<unknown, unknown>([
      [1, "number"],
      ["1", "string"],
    ])
    const before = valueIds(data)
    data.delete(1)
    expect(valueIds(data).string).toBe(before.string)
  })

  test("a key that reads like a generated id keeps its own when reordered", () => {
    const entries: Array<[unknown, string]> = [
      [1, "number"],
      ["1", "string"],
      ["1 (number)", "lookalike"],
    ]
    const before = valueIds(new Map(entries))
    const after = valueIds(new Map([...entries].reverse()))
    expect(after).toEqual(before)
    expect(new Set(Object.values(before)).size).toBe(3)

    const alone = valueIds(new Map([["1 (number)", "lookalike"]]))
    expect(before.lookalike).toBe(alone.lookalike)
  })

  test("a repeated key doesn't take the id of a key that reads like it", () => {
    const { other } = valueIds(new URLSearchParams([["a (2)", "other"]]))
    const ids = valueIds(
      new URLSearchParams([
        ["a", "first"],
        ["a", "second"],
        ["a (2)", "other"],
      ]),
    )
    expect(ids.other).toBe(other)
    expect(new Set(Object.values(ids)).size).toBe(3)
  })
})
