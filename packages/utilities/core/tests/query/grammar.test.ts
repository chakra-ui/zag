import { describe, expect, test } from "vitest"
import { createGrammar } from "../../src/query"

const grammar = createGrammar({
  filters: {
    is: { type: "enum", values: ["open", "closed", "merged"], description: "State" },
    author: { type: "text", values: [{ value: "ada", label: "Ada Lovelace" }] },
    comments: { type: "number" },
    created: { type: "date" },
    draft: { type: "boolean" },
    lang: { type: "enum", values: ["go", "typescript"], aliases: ["language"] },
    label: { type: "text", repeatable: true },
    status: { type: "enum", values: ["todo", "doing", "done"], multiple: true },
    updated: { type: "date", values: ["today"], validate: (value) => /^\d+[dwmy]$/.test(value) },
  },
  logicalOperators: ["AND", "OR"],
})

const types = (value: string) => grammar.tokenize(value).map((token) => `${token.type}:${token.value}`)
const labels = (value: string, caret = value.length) => grammar.getSuggestions({ value, caret }).map((s) => s.label)

describe("query grammar / tokenize", () => {
  test("splits a filter into key, operator and value", () => {
    expect(types("comments:>=5 bug")).toEqual(["key:comments:", "operator:>=", "value:5", "space: ", "text:bug"])
  })

  test("reads negation, quotes and logical words", () => {
    expect(types('-is:open OR author:"Ada L"')).toEqual([
      "negation:-",
      "key:is:",
      "value:open",
      "space: ",
      "logical:OR",
      "space: ",
      "key:author:",
      'value:"Ada L"',
    ])
  })

  test("covers the whole text", () => {
    const value = "  is:open   fix  "
    expect(
      grammar
        .tokenize(value)
        .map((t) => t.value)
        .join(""),
    ).toBe(value)
  })

  test("marks unknown keys and bad values invalid", () => {
    const tokens = grammar.tokenize("nope:x is:bogus comments:abc")
    expect(tokens.filter((t) => t.invalid).map((t) => t.value)).toEqual(["nope:", "bogus", "abc"])
  })

  test("leaves times and urls without a key alone", () => {
    expect(types("10:30")).toEqual(["text:10:30"])
  })

  test("resolves aliases to the filter name", () => {
    expect(grammar.tokenize("language:go")[0]).toMatchObject({ type: "key", key: "lang" })
  })
})

describe("query grammar / suggestions", () => {
  test("suggests every key in an empty query", () => {
    expect(labels("")).toEqual(["is", "author", "comments", "created", "draft", "lang", "label", "status", "updated"])
  })

  test("filters keys by what was typed", () => {
    expect(labels("la")).toEqual(["lang", "label"])
  })

  test("drops keys already used unless they allow more than one", () => {
    expect(labels("is:open label:ui ")).toEqual([
      "author",
      "comments",
      "created",
      "draft",
      "lang",
      "label",
      "status",
      "updated",
      "AND",
      "OR",
    ])
  })

  test("suggests enum values after the separator", () => {
    expect(labels("is:")).toEqual(["open", "closed", "merged"])
    expect(labels("is:cl")).toEqual(["closed"])
  })

  test("matches value labels", () => {
    expect(labels("author:love")).toEqual(["Ada Lovelace"])
  })

  test("suggests operators for numbers, then nothing", () => {
    expect(labels("comments:")).toEqual([">", ">=", "<", "<="])
    expect(labels("comments:>")).toEqual([])
  })

  test("offers comparisons beside listed date values", () => {
    const withPresets = createGrammar({ filters: { created: { type: "date", values: ["today"] } } })
    const suggest = (value: string) => withPresets.getSuggestions({ value, caret: value.length }).map((s) => s.label)
    expect(suggest("created:")).toEqual([">", ">=", "<", "<=", "today"])
    expect(suggest("created:>")).toEqual(["today"])
  })

  test("suggests true and false for booleans", () => {
    expect(labels("draft:")).toEqual(["true", "false"])
  })

  test("uses the caret, not the end of the text", () => {
    expect(labels("is: bug", 3)).toEqual(["open", "closed", "merged"])
  })
})

describe("query grammar / apply suggestion", () => {
  const apply = (value: string, caret: number, label: string) => {
    const item = grammar.getSuggestions({ value, caret }).find((s) => s.label === label)!
    return grammar.applySuggestion({ value, caret, item })
  }

  test("a key waits for its value", () => {
    expect(apply("i", 1, "is")).toEqual({ value: "is:", caret: 3 })
  })

  test("a value finishes the term with a space", () => {
    expect(apply("is:op", 5, "open")).toEqual({ value: "is:open ", caret: 8 })
  })

  test("replaces a value in the middle of the query", () => {
    expect(apply("is:cl bug", 5, "closed")).toEqual({ value: "is:closed bug", caret: 10 })
  })

  test("quotes values with spaces", () => {
    const grammarWithSpaces = createGrammar({ filters: { team: { type: "enum", values: ["Design Systems"] } } })
    const item = grammarWithSpaces.getSuggestions({ value: "team:", caret: 5 })[0]
    expect(grammarWithSpaces.applySuggestion({ value: "team:", caret: 5, item }).value).toBe('team:"Design Systems" ')
  })
})

describe("query grammar / validate and parse", () => {
  test("reports unknown keys, missing and invalid values", () => {
    expect(grammar.validate("nope:x is: comments:abc").map((e) => e.code)).toEqual([
      "unknown-key",
      "missing-value",
      "invalid-value",
    ])
  })

  test("parses filters and free text", () => {
    expect(grammar.parse('-is:open comments:>5 "memory leak" crash')).toEqual({
      filters: [
        { key: "is", operator: "=", value: "open", values: ["open"], negated: true },
        { key: "comments", operator: ">", value: "5", values: ["5"], negated: false },
      ],
      terms: ["memory leak", "crash"],
      groups: [
        {
          filters: [
            { key: "is", operator: "=", value: "open", values: ["open"], negated: true },
            { key: "comments", operator: ">", value: "5", values: ["5"], negated: false },
          ],
          terms: ["memory leak", "crash"],
        },
      ],
    })
  })

  test("splits on OR into groups", () => {
    const { groups } = grammar.parse("label:bug OR label:docs crash")
    expect(groups.map((group) => group.filters.map((filter) => filter.value))).toEqual([["bug"], ["docs"]])
    expect(groups[1].terms).toEqual(["crash"])
  })
})

describe("query grammar / lists, ranges and typos", () => {
  test("checks each item of a list", () => {
    expect(grammar.validate("status:todo,done")).toEqual([])
    expect(grammar.validate("status:todo,nope")[0]).toMatchObject({ code: "invalid-value", value: "todo,nope" })
  })

  test("suggests the next item of a list without the ones picked", () => {
    expect(labels("status:todo,")).toEqual(["doing", "done"])
    expect(labels("status:todo,do")).toEqual(["doing", "done"])
    expect(labels("status:todo,done")).toEqual([])
  })

  test("replaces only the list item under the caret", () => {
    const value = "status:todo,do"
    const item = grammar.getSuggestions({ value, caret: value.length })[1]
    expect(grammar.applySuggestion({ value, caret: value.length, item })).toEqual({
      value: "status:todo,done",
      caret: 16,
    })
  })

  test("parses a list into values", () => {
    expect(grammar.parse("status:todo,done").filters[0]).toMatchObject({ operator: "=", values: ["todo", "done"] })
  })

  test("reads ranges for numbers and dates", () => {
    expect(grammar.validate("comments:10..20 created:2024-01-01..2024-02-01")).toEqual([])
    expect(grammar.validate("comments:10..x")).toHaveLength(1)
    expect(grammar.parse("comments:10..20").filters[0]).toMatchObject({ operator: "..", values: ["10", "20"] })
  })

  test("uses a filter's own check for unlisted values", () => {
    expect(grammar.validate("updated:>7d updated:today")).toEqual([])
    expect(grammar.validate("updated:2024-01-01")).toEqual([])
    expect(grammar.validate("updated:soon")).toHaveLength(1)
  })

  test("lists the accepted values of an invalid one", () => {
    expect(grammar.validate("is:nope")[0].expected).toEqual(["open", "closed", "merged"])
    expect(grammar.validate("draft:maybe")[0].expected).toEqual(["true", "false"])
  })

  test("suggests the closest key for a typo", () => {
    expect(grammar.validate("lable:bug")[0]).toMatchObject({ code: "unknown-key", suggestion: "label" })
    expect(labels("lable:bug", 3)).toEqual(["label"])
    expect(labels("lable:bug")).toEqual(["label"])
    expect(grammar.validate("zzzz:bug")[0].suggestion).toBeUndefined()
  })

  test("marks where a suggestion matches", () => {
    const [item] = grammar.getSuggestions({ value: "author:love", caret: 11 })
    expect(item.match).toEqual({ start: 4, end: 8 })
  })
})

describe("query grammar / round trips", () => {
  const listGrammar = createGrammar({
    filters: { tag: { type: "enum", values: ["a,b", "c"], multiple: true } },
  })

  test("quotes a list value with a comma, so it reads back as one", () => {
    const value = "tag:"
    const item = listGrammar.getSuggestions({ value, caret: value.length })[0]
    const next = listGrammar.applySuggestion({ value, caret: value.length, item })

    expect(next.value).toBe('tag:"a,b"')
    expect(listGrammar.validate(next.value)).toEqual([])
    expect(listGrammar.parse(next.value).filters[0].values).toEqual(["a,b"])
  })

  const quoted = createGrammar({
    filters: {
      note: { type: "enum", values: ['say "hi, friend"'] },
      tag: { type: "enum", values: ['say "hi, friend"', "c"], multiple: true },
    },
  })

  const pickFirst = (value: string) => {
    const item = quoted.getSuggestions({ value, caret: value.length })[0]
    return quoted.applySuggestion({ value, caret: value.length, item }).value
  }

  test("escapes quotes in a value, so it reads back as one", () => {
    const next = pickFirst("note:")
    expect(next).toBe('note:"say \\"hi, friend\\"" ')
    expect(quoted.validate(next)).toEqual([])
    expect(quoted.parse(next)).toMatchObject({ filters: [{ values: ['say "hi, friend"'] }], terms: [] })
  })

  test("escapes quotes in a list value, so it reads back as one", () => {
    const next = pickFirst("tag:")
    expect(next).toBe('tag:"say \\"hi, friend\\""')
    expect(quoted.validate(next)).toEqual([])
    expect(quoted.parse(next)).toMatchObject({ filters: [{ values: ['say "hi, friend"'] }], terms: [] })
  })

  test("checks an unfinished list item that ends in a backslash", () => {
    expect(grammar.validate('status:todo,"done\\')).toHaveLength(1)
    expect(grammar.parse('status:todo,"done\\').filters).toEqual([])
  })

  test("accepts only real calendar dates", () => {
    expect(grammar.validate("created:0099-12-31 created:0004-02-29")).toEqual([])
    expect(grammar.validate("created:0100-02-29")).toHaveLength(1)
    expect(grammar.validate("created:2024-02-29")).toEqual([])
    expect(grammar.validate("created:2025-02-29")).toHaveLength(1)
    expect(grammar.validate("created:2025-13-01")).toHaveLength(1)
  })

  test("marks a filter without a value invalid", () => {
    const invalid = (value: string) =>
      grammar
        .tokenize(value)
        .filter((token) => token.invalid)
        .map((token) => `${token.type}:${token.value}`)

    expect(invalid("is:")).toEqual(["key:is:"])
    expect(invalid("comments:>")).toEqual(["operator:>"])
    expect(invalid("is:open")).toEqual([])
  })
})

const grouped = createGrammar({
  filters: {
    is: { type: "enum", values: ["open", "closed", "draft"] },
    label: { type: "text", values: ["bug", "docs"] },
  },
  logicalOperators: ["AND", "OR"],
  parentheses: true,
})

const groupedTypes = (value: string) => grouped.tokenize(value).map((token) => `${token.type}:${token.value}`)
const groupValues = (value: string) =>
  grouped.parse(value).groups.map((group) => [...group.filters.map((filter) => filter.value), ...group.terms])

describe("query grammar / parentheses", () => {
  test("reads brackets as their own tokens, even next to a word", () => {
    expect(groupedTypes("(is:open OR is:draft)")).toEqual([
      "paren:(",
      "key:is:",
      "value:open",
      "space: ",
      "logical:OR",
      "space: ",
      "key:is:",
      "value:draft",
      "paren:)",
    ])
  })

  test("keeps brackets as text without the option", () => {
    expect(types("(is:open)")).toEqual(["text:(is:open)"])
  })

  test("keeps a bracket inside quotes", () => {
    expect(groupedTypes('"a (b)"')).toEqual(['phrase:"a (b)"'])
  })

  test("expands a bracket into the groups around it", () => {
    expect(groupValues("(is:open OR is:draft) label:bug")).toEqual([
      ["open", "bug"],
      ["draft", "bug"],
    ])
  })

  test("pairs every group of two brackets", () => {
    expect(groupValues("(is:open OR is:draft) (label:bug OR label:docs)")).toEqual([
      ["open", "bug"],
      ["open", "docs"],
      ["draft", "bug"],
      ["draft", "docs"],
    ])
  })

  test("reads nested brackets", () => {
    expect(groupValues("crash (is:open OR (is:draft label:bug))")).toEqual([
      ["open", "crash"],
      ["draft", "bug", "crash"],
    ])
  })

  test("closes a bracket left open at the end", () => {
    expect(groupValues("(is:open OR is:draft")).toEqual([["open"], ["draft"]])
  })

  test("marks a bracket that closes nothing invalid", () => {
    const invalid = grouped.tokenize("is:open)").filter((token) => token.invalid)
    expect(invalid.map((token) => token.value)).toEqual([")"])
  })

  test("reports unmatched and unclosed brackets", () => {
    expect(grouped.validate(") (is:open")).toEqual([
      { code: "unmatched-paren", start: 0, end: 1 },
      { code: "unclosed-paren", start: 2, end: 3 },
    ])
    expect(grouped.validate("(is:open)")).toEqual([])
  })

  test("suggests keys right after an opening bracket", () => {
    expect(grouped.getCompletion({ value: "(is", caret: 3 })).toMatchObject({ type: "key", start: 1, query: "is" })
    expect(grouped.getSuggestions({ value: "(", caret: 1 }).map((item) => item.label)).toEqual(["is", "label"])
  })

  test("suggests values before a closing bracket", () => {
    expect(grouped.getCompletion({ value: "(is:op)", caret: 6 })).toMatchObject({ type: "value", query: "op" })
  })

  test("keeps a picked value inside the bracket", () => {
    const [item] = grouped.getSuggestions({ value: "(is:op)", caret: 6 })
    expect(grouped.applySuggestion({ value: "(is:op)", caret: 6, item })).toEqual({ value: "(is:open)", caret: 8 })
  })

  test("suggests a filter again after OR", () => {
    expect(grouped.getSuggestions({ value: "(is:open OR ", caret: 12 }).map((item) => item.label)).toContain("is")
    expect(grouped.getSuggestions({ value: "is:open ", caret: 8 }).map((item) => item.label)).not.toContain("is")
  })
})

const withNot = createGrammar({
  filters: {
    is: { type: "enum", values: ["open", "closed"] },
    label: { type: "text" },
  },
  logicalOperators: ["AND", "OR", "NOT"],
  parentheses: true,
})

const negations = (value: string) => withNot.parse(value).filters.map((filter) => `${filter.key}:${filter.negated}`)

describe("query grammar / NOT", () => {
  test("excludes the filter after it", () => {
    expect(negations("NOT is:open label:bug")).toEqual(["is:true", "label:false"])
  })

  test("cancels out a leading minus", () => {
    expect(negations("NOT -is:open")).toEqual(["is:false"])
  })

  test("works inside a bracket", () => {
    expect(withNot.parse("(NOT is:open OR label:bug)").groups.map((group) => group.filters[0].negated)).toEqual([
      true,
      false,
    ])
  })

  test("reports NOT before free text or a bracket", () => {
    expect(withNot.validate("NOT crash").map((error) => error.code)).toEqual(["misplaced-not"])
    expect(withNot.validate("NOT (is:open)").map((error) => error.code)).toEqual(["misplaced-not"])
    expect(
      withNot
        .tokenize("NOT crash")
        .filter((token) => token.invalid)
        .map((token) => token.value),
    ).toEqual(["NOT"])
  })

  test("waits while the filter after it is still being typed", () => {
    expect(withNot.validate("is:open NOT")).toEqual([])
    expect(withNot.tokenize("is:open NOT ").some((token) => token.invalid)).toBe(false)
  })
})
