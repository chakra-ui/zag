import type { FilterWord, GrammarContext, ReadQuery } from "./context"
import { isParen } from "./read"
import { fillTokenGaps, type Word } from "./tokens"
import type { Token } from "./types"
import { isValidWord } from "./values"

export function tokenizeQuery(ctx: GrammarContext, query: ReadQuery): Token[] {
  const tokens: Token[] = []

  for (let i = 0; i < query.words.length; i++) {
    const word = query.words[i]
    const invalid = query.unmatched.has(i) || query.misplacedNot.has(i)
    tokenizeWord(ctx, tokens, word, query.parts[i], invalid)
  }

  return fillTokenGaps(query.value, tokens)
}

function tokenizeWord(ctx: GrammarContext, tokens: Token[], word: Word, part: FilterWord | null, invalid: boolean) {
  const { start, end, text } = word

  if (isParen(ctx, word)) {
    tokens.push({ type: "paren", value: text, start, end, invalid: invalid || undefined })
    return
  }

  if (ctx.logicalSet.has(text)) {
    tokens.push({ type: "logical", value: text, start, end, invalid: invalid || undefined })
    return
  }

  if (!part) {
    const type = text.charCodeAt(0) === 34 ? "phrase" : "text"
    tokens.push({ type, value: text, start, end })
    return
  }

  const { filter, operator } = part
  const key = filter?.name ?? part.key
  // No value yet: the word's last token carries the error, so it waits while it's being typed
  const missingValue = !!filter && !part.value

  if (part.negated) {
    tokens.push({ type: "negation", value: "-", start, end: part.keyStart, key })
  }

  tokens.push({
    type: "key",
    value: text.slice(part.keyStart - start, part.restStart - start),
    start: part.keyStart,
    end: part.restStart,
    key,
    invalid: !filter || (missingValue && !operator) || undefined,
  })

  if (operator) {
    tokens.push({
      type: "operator",
      value: operator,
      start: part.restStart,
      end: part.valueStart,
      key,
      invalid: missingValue || undefined,
    })
  }

  if (part.value) {
    tokens.push({
      type: "value",
      value: part.value,
      start: part.valueStart,
      end,
      key,
      invalid: (filter && !isValidWord(part)) || undefined,
    })
  }
}
