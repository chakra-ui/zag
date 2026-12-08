import type { FilterWord, GrammarContext, ReadQuery, WordShape } from "./context"
import { scanWords, type Word } from "./tokens"
import { readOperator } from "./values"

const KEY_RE = /^[A-Za-z_][\w.-]*$/

/**
 * Splits a query into words and reads the filter in each. The last result is kept: the machine and the app ask
 * about the same text several times per keystroke.
 */
export function createReader(ctx: GrammarContext) {
  let last: ReadQuery | null = null

  // Most words don't change between keystrokes: read each text once
  const shapes = new Map<string, WordShape | null>()

  function readShape(text: string): WordShape | null {
    const negated = ctx.negation && text.length > 1 && text.charCodeAt(0) === 45
    const keyOffset = negated ? 1 : 0
    const separatorIndex = text.indexOf(ctx.separator, keyOffset)
    if (separatorIndex <= keyOffset) return null

    const key = text.slice(keyOffset, separatorIndex)
    if (!KEY_RE.test(key)) return null

    const filter = ctx.filterByName.get(key.toLowerCase())
    const restOffset = separatorIndex + ctx.separator.length
    const rest = text.slice(restOffset)
    const operator = filter ? readOperator(rest, filter.operatorsByLength) : undefined

    return {
      negated,
      key,
      keyOffset,
      restOffset,
      valueOffset: restOffset + (operator?.length ?? 0),
      filter,
      operator,
      value: rest.slice(operator?.length ?? 0),
    }
  }

  function readFilterWord(word: Word): FilterWord | null {
    let shape = shapes.get(word.text)
    if (shape === undefined) {
      shape = readShape(word.text)
      if (shapes.size > 500) shapes.clear()
      shapes.set(word.text, shape)
    }
    if (!shape) return null

    return {
      word,
      negated: shape.negated,
      key: shape.key,
      keyStart: word.start + shape.keyOffset,
      restStart: word.start + shape.restOffset,
      filter: shape.filter,
      operator: shape.operator,
      valueStart: word.start + shape.valueOffset,
      value: shape.value,
      shape,
    }
  }

  return function read(value: string): ReadQuery {
    if (last?.value === value) return last

    const words = scanWords(value, ctx.parentheses)
    const parts = words.map((word) =>
      ctx.logicalSet.has(word.text) || isParen(ctx, word) ? null : readFilterWord(word),
    )

    const unmatched = new Set<number>()
    const unclosed: number[] = []
    const misplacedNot = new Set<number>()

    for (let i = 0; i < words.length; i++) {
      const word = words[i]

      if (isParen(ctx, word)) {
        if (word.text === "(") unclosed.push(i)
        else if (unclosed.pop() === undefined) unmatched.add(i)
        continue
      }

      // `NOT` excludes the filter after it; anything else after it means nothing. At the end, it's still being typed.
      if (isNot(ctx, word) && i + 1 < words.length && !parts[i + 1]) misplacedNot.add(i)
    }

    last = { value, words, parts, unmatched, unclosed, misplacedNot }
    return last
  }
}

export function isParen(ctx: GrammarContext, word: Word) {
  return ctx.parentheses && word.text.length === 1 && (word.text === "(" || word.text === ")")
}

export function isOr(ctx: GrammarContext, word: Word) {
  return word.text === "OR" && ctx.logicalSet.has("OR")
}

export function isNot(ctx: GrammarContext, word: Word) {
  return word.text === "NOT" && ctx.logicalSet.has("NOT")
}

/** The word the caret is in or just after, or -1 between words */
export function findWordIndex(ctx: GrammarContext, { words }: ReadQuery, caret: number) {
  // Words are in order: stop at the first one that ends at or after the caret
  for (let i = 0; i < words.length; i++) {
    // A bracket is never completed: the caret beside it belongs to the next word, or a new one
    if (words[i].end < caret || isParen(ctx, words[i])) continue
    return words[i].start <= caret ? i : -1
  }
  return -1
}
