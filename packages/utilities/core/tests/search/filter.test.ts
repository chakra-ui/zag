import { describe, expect, test } from "vitest"
import { createFilter } from "../../src/search"

describe("createFilter", () => {
  const { startsWith, endsWith, contains } = createFilter({ sensitivity: "base" })

  test("ignores case and accents", () => {
    expect(startsWith("Éditer", "edi")).toBe(true)
    expect(endsWith("Café", "CAFE")).toBe(true)
    expect(contains("Crème brûlée", "brulee")).toBe(true)
  })

  test("matches composed and decomposed text", () => {
    expect(contains("Café", "café")).toBe(true)
  })

  test("returns false when nothing matches", () => {
    expect(startsWith("Apple", "pp")).toBe(false)
    expect(contains("Apple", "xyz")).toBe(false)
    expect(contains("ab", "abc")).toBe(false)
  })

  test("matches text of a different length", () => {
    const filter = createFilter({ locale: "de", sensitivity: "base" })
    expect(filter.prefixLength("Straßenbahn", "strasse")).toBe(6)
    expect(filter.startsWith("Straßenbahn", "strasse")).toBe(true)
  })

  test("matches a ligature", () => {
    expect(createFilter({ sensitivity: "base" }).prefixLength("ﬁnance", "fin")).toBe(2)
  })

  test("prefixLength is -1 when the text doesn't start with the query", () => {
    expect(createFilter({ sensitivity: "base" }).prefixLength("Apple", "b")).toBe(-1)
    expect(createFilter({ sensitivity: "base" }).prefixLength("Apple", "apples")).toBe(-1)
  })

  test("never splits an accent from its letter", () => {
    const filter = createFilter({ sensitivity: "accent" })
    expect(filter.startsWith("cafe\u0301s", "cafe")).toBe(false)
    expect(filter.prefixLength("cafe\u0301s", "café")).toBe(5)
    expect(filter.contains("le cafe\u0301", "cafe")).toBe(false)
  })

  test("never splits an emoji", () => {
    const filter = createFilter({ sensitivity: "base" })
    expect(filter.startsWith("👨‍👩‍👧 family", "👨")).toBe(false)
    expect(filter.prefixLength("👨‍👩‍👧 family", "👨‍👩‍👧 f")).toBe(10)
  })

  test("matches a contraction", () => {
    expect(createFilter({ locale: "da", sensitivity: "base" }).prefixLength("Aalborg", "å")).toBe(2)
  })

  test("uses the locale's letters", () => {
    expect(createFilter({ locale: "sv", sensitivity: "base" }).startsWith("Åsa", "a")).toBe(false)
    expect(createFilter({ locale: "en", sensitivity: "base" }).startsWith("Åsa", "a")).toBe(true)
    expect(createFilter({ locale: "tr", sensitivity: "base" }).startsWith("Irmak", "i")).toBe(false)
    expect(createFilter({ locale: "tr", sensitivity: "base" }).startsWith("İstanbul", "i")).toBe(true)
  })

  test("ignores punctuation inside a match", () => {
    const filter = createFilter({ sensitivity: "base", ignorePunctuation: true })
    expect(filter.prefixLength("co-op", "coo")).toBe(4)
    expect(filter.startsWith("abc", "-")).toBe(true)
  })

  test("matches accented letters that expand", () => {
    const filter = createFilter({ locale: "de-u-co-phonebk", sensitivity: "base" })
    expect(filter.prefixLength("Äpfel", "ae")).toBe(1)
  })

  test("respects accents when sensitivity is accent", () => {
    const filter = createFilter({ sensitivity: "accent" })
    expect(filter.startsWith("Éditer", "edi")).toBe(false)
    expect(filter.startsWith("Éditer", "édi")).toBe(true)
  })

  test("matches across symbols and quotes", () => {
    const filter = createFilter({ sensitivity: "base" })
    expect(filter.startsWith("👋 Hello — “friend”", "👋 hello — “fr")).toBe(true)
    expect(filter.contains("👋 Hello — “friend”", "friend”")).toBe(true)
  })

  test("respects case when sensitivity is variant", () => {
    const filter = createFilter()
    expect(filter.contains("Apple", "apple")).toBe(false)
    expect(filter.contains("Apple", "App")).toBe(true)
  })
})
