import { toHalfWidth } from "./text"
import type { Mask, MaskCleanResult, MaskFormatResult } from "./types"

export type MaskPattern = string | ReadonlyArray<string | RegExp>

export interface PatternMaskOptions {
  /** Pattern characters that stand for a slot. Merged over `9` (digit), `a` (letter) and `*` (either) */
  tokens?: Record<string, RegExp> | undefined
}

type Part = { type: "slot"; test: RegExp } | { type: "literal"; char: string }

interface CleanedText extends MaskCleanResult {
  /** Characters a slot would take past the pattern's end */
  overflow: string
}

interface ParsedPattern {
  parts: Part[]
  slots: number
  literals: Set<string>
  /** Whether any slot takes the character */
  accepts(char: string): boolean
}

const DEFAULT_TOKENS: Record<string, RegExp> = {
  "9": /[0-9]/,
  a: /\p{L}/u,
  "*": /[\p{L}0-9]/u,
}

// A function mask reads its pattern from the raw value; a few passes settle one that switches as it grows
const MAX_RESOLVE_PASSES = 3

const WHITESPACE = /\s/
const STATEFUL_FLAGS = /[gy]/g

/**
 * A mask from a pattern: `"(999) 999-9999"`, `"99/99"`, or an array of literals and one-character `RegExp` slots.
 * A function picks the pattern from the raw value, for masks that change as it grows, like card numbers.
 * `\` makes the next pattern character a literal.
 */
export function createPatternMask(
  pattern: MaskPattern | ((raw: string) => MaskPattern),
  options: PatternMaskOptions = {},
): Mask {
  const tokens = { ...DEFAULT_TOKENS, ...options.tokens }
  const cache = new Map<string, ParsedPattern>()

  function resolve(raw: string) {
    const current = typeof pattern === "function" ? pattern(raw) : pattern
    const key = getPatternKey(current)

    let parsed = cache.get(key)
    if (!parsed) {
      parsed = parsePattern(current, tokens)
      cache.set(key, parsed)
    }

    return parsed
  }

  function clean(text: string): MaskCleanResult {
    const input = toHalfWidth(text)
    let parsed = resolve("")
    let result = cleanText(parsed, input)

    // The pattern is picked with the overflow too, so the character that makes a mask grow isn't refused
    for (let pass = 0; pass < MAX_RESOLVE_PASSES; pass++) {
      const next = resolve(result.raw + result.overflow)
      if (next === parsed) break
      parsed = next
      result = cleanText(parsed, input)
    }

    return { raw: result.raw, rejected: result.rejected, tail: result.tail }
  }

  function format(raw: string): MaskFormatResult {
    return formatParts(resolve(raw), raw)
  }

  function isComplete(raw: string) {
    return raw.length > 0 && raw.length === resolve(raw).slots
  }

  return { clean, format, isComplete }
}

/* -----------------------------------------------------------------------------
 * Reading and writing
 * -----------------------------------------------------------------------------*/

function cleanText(parsed: ParsedPattern, text: string): CleanedText {
  const result = cleanParts(parsed, text, true)
  if (result.raw.length === parsed.slots || !isUnformatted(parsed, text)) return result

  // Unformatted text with exactly one character per slot is raw, even when it starts like a literal (`7` in `+7 (999)`)
  const literal = cleanParts(parsed, text, false)
  if (literal.raw.length === parsed.slots && !literal.rejected) return literal

  return result
}

function cleanParts(parsed: ParsedPattern, text: string, absorb: boolean): CleanedText {
  const { parts, literals } = parsed
  let raw = ""
  let rejected = ""
  let overflow = ""
  let index = 0
  let lastSlot = -1

  for (const char of text) {
    // Literals ahead are the mask's to write; a typed one that matches is taken as that literal
    let next = index
    while (next < parts.length) {
      const part = parts[next]
      if (part.type === "slot" || (absorb && part.char === char)) break
      next++
    }

    const part = parts[next]

    if (part?.type === "literal") {
      index = next + 1
    } else if (part?.type === "slot" && part.test.test(char)) {
      raw += char
      index = next + 1
      lastSlot = next
    } else if (literals.has(char) || WHITESPACE.test(char)) {
      continue
    } else if (!part && parsed.accepts(char)) {
      overflow += char
      rejected += char
    } else {
      rejected += char
    }
  }

  // Literals typed after the last raw character stay in the text, so the keystroke shows
  let tail = ""
  for (let i = lastSlot + 1; i < index; i++) {
    const part = parts[i]
    if (part.type === "literal") tail += part.char
  }

  return { raw, rejected, overflow, tail }
}

/** Whether every character is one a slot takes, like a pasted `7012345678` */
function isUnformatted(parsed: ParsedPattern, text: string) {
  for (const char of text) {
    if (!parsed.accepts(char)) return false
  }
  return true
}

function formatParts(parsed: ParsedPattern, raw: string): MaskFormatResult {
  const positions: number[] = []
  const complete = raw.length >= parsed.slots
  let value = ""
  let index = 0

  for (const part of parsed.parts) {
    if (part.type === "literal") {
      // Written once a raw character follows it, or at the end of a full mask (` USD`)
      if (index >= raw.length && !complete) break
      value += part.char
      continue
    }

    if (index >= raw.length) break
    positions.push(value.length)
    value += raw[index]
    index++
  }

  return { value, positions }
}

/* -----------------------------------------------------------------------------
 * Parsing
 * -----------------------------------------------------------------------------*/

function parsePattern(pattern: MaskPattern, tokens: Record<string, RegExp>): ParsedPattern {
  const parts: Part[] = []

  if (typeof pattern === "string") {
    let escaped = false
    for (const char of pattern) {
      if (escaped) {
        parts.push({ type: "literal", char })
        escaped = false
      } else if (char === "\\") {
        escaped = true
      } else if (tokens[char]) {
        parts.push({ type: "slot", test: toStateless(tokens[char]) })
      } else {
        parts.push({ type: "literal", char })
      }
    }
  } else {
    for (const item of pattern) {
      if (typeof item === "string") {
        for (const char of item) parts.push({ type: "literal", char })
      } else {
        parts.push({ type: "slot", test: toStateless(item) })
      }
    }
  }

  const literals = new Set<string>()
  let slots = 0

  for (const part of parts) {
    if (part.type === "literal") literals.add(part.char)
    else slots++
  }

  const tests = parts.flatMap((part) => (part.type === "slot" ? [part.test] : []))
  const accepts = (char: string) => tests.some((test) => test.test(char))

  return { parts, slots, literals, accepts }
}

// `g` and `y` make `test` remember `lastIndex`, so the same character would pass and fail in turn
function toStateless(regex: RegExp) {
  if (!regex.global && !regex.sticky) return regex
  return new RegExp(regex.source, regex.flags.replace(STATEFUL_FLAGS, ""))
}

function getPatternKey(pattern: MaskPattern) {
  if (typeof pattern === "string") return pattern
  return pattern.map((item) => (typeof item === "string" ? `'${item}'` : `${item}`)).join("")
}
