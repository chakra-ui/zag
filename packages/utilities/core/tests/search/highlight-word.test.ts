import { describe, expect, test } from "vitest"
import { highlightWord } from "../../src/search"

describe("highlightWord / First Occurrence", () => {
  test("works", () => {
    const result = highlightWord({ text: "Hello world", query: "world" })
    expect(result).toMatchInlineSnapshot(`
      [
        {
          "match": false,
          "text": "Hello ",
        },
        {
          "match": true,
          "text": "world",
        },
      ]
    `)
  })

  test("case sensitivity", () => {
    const result = highlightWord({ text: "Hello World", query: "world", ignoreCase: false })
    expect(result).toMatchInlineSnapshot(`
      [
        {
          "match": false,
          "text": "Hello World",
        },
      ]
    `)
  })

  test("ignoring case", () => {
    const result = highlightWord({ text: "Hello World", query: "world", ignoreCase: true })
    expect(result).toMatchInlineSnapshot(`
      [
        {
          "match": false,
          "text": "Hello ",
        },
        {
          "match": true,
          "text": "World",
        },
      ]
    `)
  })

  test("query is not found", () => {
    const result = highlightWord({ text: "Hello World", query: "foo" })
    expect(result).toMatchInlineSnapshot(`
      [
        {
          "match": false,
          "text": "Hello World",
        },
      ]
    `)
  })

  test("empty query", () => {
    const result = highlightWord({ text: "Hello World", query: "" })
    expect(result).toMatchInlineSnapshot(`
      [
        {
          "match": false,
          "text": "Hello World",
        },
      ]
    `)
  })

  test("query at the beginning", () => {
    const result = highlightWord({ text: "Hello World", query: "Hello" })
    expect(result).toMatchInlineSnapshot(`
      [
        {
          "match": true,
          "text": "Hello",
        },
        {
          "match": false,
          "text": " World",
        },
      ]
    `)
  })

  test("query at the end", () => {
    const result = highlightWord({ text: "Hello World", query: "World" })
    expect(result).toMatchInlineSnapshot(`
      [
        {
          "match": false,
          "text": "Hello ",
        },
        {
          "match": true,
          "text": "World",
        },
      ]
    `)
  })

  test("highlights the first match of any term when matchAll is false", () => {
    const result = highlightWord({ text: "Hello world", query: ["rld", "llo"], matchAll: false })
    expect(result).toEqual([
      { text: "He", match: false },
      { text: "llo", match: true },
      { text: " world", match: false },
    ])
  })

  test("keeps match indexes when lowercasing changes the text length", () => {
    const result = highlightWord({ text: "İstanbul cat", query: "cat", ignoreCase: true })
    expect(result).toEqual([
      { text: "İstanbul ", match: false },
      { text: "cat", match: true },
    ])
  })

  test("not exact match partial words", () => {
    const result = highlightWord({ text: "The quickly brown fox", query: "quick", exactMatch: true })
    expect(result).toMatchInlineSnapshot(`
      [
        {
          "match": false,
          "text": "The quickly brown fox",
        },
      ]
    `)
  })

  test("exact match complete words", () => {
    const result = highlightWord({ text: "The quick brown fox", query: "quick", exactMatch: true })
    expect(result).toMatchInlineSnapshot(`
      [
        {
          "match": false,
          "text": "The ",
        },
        {
          "match": true,
          "text": "quick",
        },
        {
          "match": false,
          "text": " brown fox",
        },
      ]
    `)
  })

  test("exact match without ignore case", () => {
    const result = highlightWord({ text: "The QUICK brown fox", query: "quick", exactMatch: true, ignoreCase: false })
    expect(result).toMatchInlineSnapshot(`
      [
        {
          "match": false,
          "text": "The QUICK brown fox",
        },
      ]
    `)
  })

  test("exact match with ignore case", () => {
    const result = highlightWord({ text: "The QUICK brown fox", query: "quick", exactMatch: true, ignoreCase: true })
    expect(result).toMatchInlineSnapshot(`
      [
        {
          "match": false,
          "text": "The ",
        },
        {
          "match": true,
          "text": "QUICK",
        },
        {
          "match": false,
          "text": " brown fox",
        },
      ]
    `)
  })
})

describe("highlightWord / Multiple Occurrences", () => {
  test("works", () => {
    const result = highlightWord({
      text: "The quick brown fox jumped over the lazy dog in the fog",
      query: "og",
      matchAll: true,
    })

    expect(result).toMatchInlineSnapshot(`
      [
        {
          "match": false,
          "text": "The quick brown fox jumped over the lazy d",
        },
        {
          "match": true,
          "text": "og",
        },
        {
          "match": false,
          "text": " in the f",
        },
        {
          "match": true,
          "text": "og",
        },
      ]
    `)
  })

  test("array query", () => {
    const result = highlightWord({
      text: "The quick brown fox jumps over the lazy dog",
      query: ["quick", "lazy"],
    })

    expect(result).toMatchInlineSnapshot(`
      [
        {
          "match": false,
          "text": "The ",
        },
        {
          "match": true,
          "text": "quick",
        },
        {
          "match": false,
          "text": " brown fox jumps over the ",
        },
        {
          "match": true,
          "text": "lazy",
        },
        {
          "match": false,
          "text": " dog",
        },
      ]
    `)
  })

  test("case sensitivity", () => {
    const result = highlightWord({
      text: "The QUICK brown fox",
      query: "quick",
      matchAll: true,
      ignoreCase: false,
    })

    expect(result).toMatchInlineSnapshot(`
      [
        {
          "match": false,
          "text": "The QUICK brown fox",
        },
      ]
    `)

    const result2 = highlightWord({
      text: "The QUICK brown fox",
      query: "quick",
      matchAll: true,
      ignoreCase: true,
    })

    expect(result2).toMatchInlineSnapshot(`
      [
        {
          "match": false,
          "text": "The ",
        },
        {
          "match": true,
          "text": "QUICK",
        },
        {
          "match": false,
          "text": " brown fox",
        },
      ]
    `)
  })

  test("special characters in query", () => {
    const result = highlightWord({
      text: "The (quick) brown fox",
      query: "(quick)",
      matchAll: true,
    })

    expect(result).toMatchInlineSnapshot(`
      [
        {
          "match": false,
          "text": "The ",
        },
        {
          "match": true,
          "text": "(quick)",
        },
        {
          "match": false,
          "text": " brown fox",
        },
      ]
    `)
  })

  test("empty query", () => {
    const result = highlightWord({ text: "The quick brown fox", query: "", matchAll: true })
    expect(result).toMatchInlineSnapshot(`
      [
        {
          "match": false,
          "text": "The quick brown fox",
        },
      ]
    `)
  })

  test("query longer than text", () => {
    const result = highlightWord({ text: "fox", query: "quick brown fox", matchAll: true })
    expect(result).toMatchInlineSnapshot(`
      [
        {
          "match": false,
          "text": "fox",
        },
      ]
    `)
  })

  test("applies to all matches", () => {
    const result = highlightWord({
      text: "match match match",
      query: "match",
      matchAll: true,
    })

    expect(result).toMatchInlineSnapshot(`
      [
        {
          "match": true,
          "text": "match",
        },
        {
          "match": false,
          "text": " ",
        },
        {
          "match": true,
          "text": "match",
        },
        {
          "match": false,
          "text": " ",
        },
        {
          "match": true,
          "text": "match",
        },
      ]
    `)
  })

  test("does not parse regex characters", () => {
    const result = highlightWord({
      text: "match match match",
      query: "(.)+",
      matchAll: true,
    })

    expect(result).toMatchInlineSnapshot(`
      [
        {
          "match": false,
          "text": "match match match",
        },
      ]
    `)
  })

  test("filter empty items in query", () => {
    const result = highlightWord({
      text: "The quick brown fox",
      query: ["", "quick", "", "fox"],
      matchAll: true,
    })

    expect(result).toMatchInlineSnapshot(`
      [
        {
          "match": false,
          "text": "The ",
        },
        {
          "match": true,
          "text": "quick",
        },
        {
          "match": false,
          "text": " brown ",
        },
        {
          "match": true,
          "text": "fox",
        },
      ]
    `)
  })

  test("query with only empty items", () => {
    const result = highlightWord({ text: "The fox", query: ["", ""], matchAll: true })
    expect(result).toMatchInlineSnapshot(`
      [
        {
          "match": false,
          "text": "The fox",
        },
      ]
    `)
  })

  test("not exact match partial words", () => {
    const result = highlightWord({
      text: "The quickly brown fox quick runs",
      query: "quick",
      exactMatch: true,
      matchAll: true,
    })
    expect(result).toMatchInlineSnapshot(`
      [
        {
          "match": false,
          "text": "The quickly brown fox ",
        },
        {
          "match": true,
          "text": "quick",
        },
        {
          "match": false,
          "text": " runs",
        },
      ]
    `)
  })

  test("exact match without ignore case", () => {
    const result = highlightWord({
      text: "The QUICK brown fox quick runs",
      query: "quick",
      exactMatch: true,
      ignoreCase: false,
      matchAll: true,
    })
    expect(result).toMatchInlineSnapshot(`
      [
        {
          "match": false,
          "text": "The QUICK brown fox ",
        },
        {
          "match": true,
          "text": "quick",
        },
        {
          "match": false,
          "text": " runs",
        },
      ]
    `)
  })

  test("exact match with ignore case", () => {
    const result = highlightWord({
      text: "The QUICK brown fox quick runs",
      query: "quick",
      exactMatch: true,
      ignoreCase: true,
      matchAll: true,
    })
    expect(result).toMatchInlineSnapshot(`
      [
        {
          "match": false,
          "text": "The ",
        },
        {
          "match": true,
          "text": "QUICK",
        },
        {
          "match": false,
          "text": " brown fox ",
        },
        {
          "match": true,
          "text": "quick",
        },
        {
          "match": false,
          "text": " runs",
        },
      ]
    `)
  })

  test("exact match with array query", () => {
    const result = highlightWord({
      text: "The quickly brown fox runs fast",
      query: ["quick", "fast"],
      exactMatch: true,
      matchAll: true,
    })
    expect(result).toMatchInlineSnapshot(`
      [
        {
          "match": false,
          "text": "The quickly brown fox runs ",
        },
        {
          "match": true,
          "text": "fast",
        },
      ]
    `)
  })

  test("exact match with array query and ignore case", () => {
    const result = highlightWord({
      text: "The QUICKLY brown FOX runs FAST",
      query: ["quick", "fox", "fast"],
      exactMatch: true,
      ignoreCase: true,
      matchAll: true,
    })
    expect(result).toMatchInlineSnapshot(`
      [
        {
          "match": false,
          "text": "The QUICKLY brown ",
        },
        {
          "match": true,
          "text": "FOX",
        },
        {
          "match": false,
          "text": " runs ",
        },
        {
          "match": true,
          "text": "FAST",
        },
      ]
    `)
  })

  test("exact match with punctuation boundaries", () => {
    const result = highlightWord({
      text: "Hello, world! The world is nice.",
      query: "world",
      exactMatch: true,
      matchAll: true,
    })
    expect(result).toMatchInlineSnapshot(`
      [
        {
          "match": false,
          "text": "Hello, ",
        },
        {
          "match": true,
          "text": "world",
        },
        {
          "match": false,
          "text": "! The ",
        },
        {
          "match": true,
          "text": "world",
        },
        {
          "match": false,
          "text": " is nice.",
        },
      ]
    `)
  })
})

describe("highlightWord / overlapping queries", () => {
  test("highlights the longest query when a shorter prefix is listed first", () => {
    const result = highlightWord({ text: "quick quickly", query: ["quick", "quickly"] })
    expect(result).toEqual([
      { text: "quick", match: true },
      { text: " ", match: false },
      { text: "quickly", match: true },
    ])
  })

  test("highlights the longest query regardless of query order", () => {
    const result = highlightWord({ text: "react re", query: ["re", "react"] })
    expect(result).toEqual([
      { text: "react", match: true },
      { text: " ", match: false },
      { text: "re", match: true },
    ])
  })

  test("highlights the longest query when matchAll is false", () => {
    const result = highlightWord({ text: "quickly quick", query: ["quick", "quickly"], matchAll: false })
    expect(result).toEqual([
      { text: "quickly", match: true },
      { text: " quick", match: false },
    ])
  })
})

describe("highlightWord / exactMatch word boundaries", () => {
  const matches = (
    text: string,
    query: string | string[],
    options: { matchAll?: boolean; ignoreCase?: boolean } = {},
  ) =>
    highlightWord({ text, query, exactMatch: true, ...options })
      .filter((chunk) => chunk.match)
      .map((chunk) => chunk.text)

  test("matches whole Korean words", () => {
    expect(matches("토스 증권 앱", "증권")).toEqual(["증권"])
    expect(matches("증권 증권사 증권", "증권", { matchAll: true })).toEqual(["증권", "증권"])
  })

  test("skips Korean words that only contain the query", () => {
    const result = highlightWord({ text: "증권사 증권", query: "증권", exactMatch: true })
    expect(result).toEqual([
      { text: "증권사 ", match: false },
      { text: "증권", match: true },
    ])
  })

  test("matches words that start or end with accented letters", () => {
    expect(matches("Le café est fermé", "café")).toEqual(["café"])
    expect(matches("Über alles", "über", { ignoreCase: true })).toEqual(["Über"])
    expect(matches("Москва и Москва-река", "Москва", { matchAll: true })).toEqual(["Москва", "Москва"])
  })

  test("does not match inside words that contain accented letters", () => {
    expect(matches("naïve", "na")).toEqual([])
    expect(matches("cafés", "café")).toEqual([])
    expect(matches("naïve", ["na", "ve"], { matchAll: true })).toEqual([])
  })

  test("falls back to another query when one runs into a longer word", () => {
    expect(matches("증권사", ["증권", "증권사"], { matchAll: true })).toEqual(["증권사"])
    expect(matches("quickly quick", ["quick", "quickly"], { matchAll: true })).toEqual(["quickly", "quick"])
  })

  test("matches queries that start or end with punctuation", () => {
    expect(matches("I like C++ a lot", "C++")).toEqual(["C++"])
    expect(matches("re-run the re-run", "re-run", { matchAll: true })).toEqual(["re-run", "re-run"])
  })

  test("finds a whole word that overlaps a rejected candidate", () => {
    const result = highlightWord({ text: "yx x x", query: "x x", exactMatch: true, matchAll: true })
    expect(result).toEqual([
      { text: "yx ", match: false },
      { text: "x x", match: true },
    ])
  })
})

describe("highlightWord / letters that change length in lowercase", () => {
  const marked = (props: Parameters<typeof highlightWord>[0]) =>
    highlightWord(props)
      .map(({ text, match }) => (match ? `[${text}]` : text))
      .join("")

  test("matches the letter by its base letter", () => {
    expect(marked({ text: "İstanbul", query: "i", ignoreCase: true })).toBe("[İ]stanbul")
    expect(marked({ text: "İzmir, İstanbul", query: "i", ignoreCase: true, matchAll: true })).toBe(
      "[İ]zm[i]r, [İ]stanbul",
    )
  })

  test("marks the right letters after it", () => {
    expect(marked({ text: "İstanbul", query: "stanbul", ignoreCase: true })).toBe("İ[stanbul]")
    expect(marked({ text: "İİ 👍 tan", query: ["TAN", "👍"], ignoreCase: true })).toBe("İİ [👍] [tan]")
  })

  test("matches the letter itself", () => {
    expect(marked({ text: "in İstanbul", query: "İstanbul", ignoreCase: true })).toBe("in [İstanbul]")
    expect(marked({ text: "in İstanbul", query: "İSTANBUL", ignoreCase: true, exactMatch: true })).toBe("in [İstanbul]")
  })

  test("doesn't match the base letter when case matters", () => {
    expect(marked({ text: "İstanbul", query: "i" })).toBe("İstanbul")
  })
})
