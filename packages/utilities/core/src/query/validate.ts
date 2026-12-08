import type { GrammarContext, ReadQuery } from "./context"
import type { QueryError } from "./types"
import { getExpectedValues, isValidWord, unquote } from "./values"

export function validateQuery(ctx: GrammarContext, query: ReadQuery): QueryError[] {
  const { words, parts, unmatched, unclosed, misplacedNot } = query
  const errors: QueryError[] = []

  for (let i = 0; i < words.length; i++) {
    const part = parts[i]
    if (!part) continue

    if (!part.filter) {
      errors.push({
        code: "unknown-key",
        key: part.key,
        suggestion: ctx.findClosestKey(part.key),
        start: part.keyStart,
        end: part.restStart,
      })
      continue
    }

    const key = part.filter.name

    if (!part.value) {
      errors.push({ code: "missing-value", key, start: part.keyStart, end: words[i].end })
      continue
    }

    if (!isValidWord(part)) {
      errors.push({
        code: "invalid-value",
        key,
        value: unquote(part.value),
        expected: getExpectedValues(part.filter),
        start: part.valueStart,
        end: words[i].end,
      })
    }
  }

  // Errors about the query's shape, not one filter: rare, so the sort only runs when there are some
  if (unmatched.size === 0 && unclosed.length === 0 && misplacedNot.size === 0) return errors

  for (const i of unmatched) errors.push({ code: "unmatched-paren", start: words[i].start, end: words[i].end })
  for (const i of unclosed) errors.push({ code: "unclosed-paren", start: words[i].start, end: words[i].end })
  for (const i of misplacedNot) errors.push({ code: "misplaced-not", start: words[i].start, end: words[i].end })

  return errors.sort((a, b) => a.start - b.start)
}
