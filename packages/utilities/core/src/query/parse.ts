import type { GrammarContext, ReadQuery } from "./context"
import { isNot, isOr, isParen } from "./read"
import type { ParsedFilter, ParsedGroup, ParsedQuery } from "./types"
import { isValidWord, readValues, unquote } from "./values"

/**
 * Reads the query into filters, terms and the groups to match. `OR` splits groups, everything else in a group must
 * match, and brackets are expanded: `(a OR b) c` gives `a c` and `b c`.
 */
export function parseQuery(ctx: GrammarContext, query: ReadQuery): ParsedQuery {
  const { words, parts } = query
  const result: ParsedQuery = { filters: [], terms: [], groups: [] }
  let index = 0

  // `a OR b`: groups to match any of
  function readAny(depth: number): ParsedGroup[] {
    let groups = readAll(depth)
    while (index < words.length && isOr(ctx, words[index])) {
      index++
      groups = groups.concat(readAll(depth))
    }
    return groups
  }

  // `a b (c OR d)`: everything must match, so a bracket's groups each get what's around them
  function readAll(depth: number): ParsedGroup[] {
    let groups: ParsedGroup[] = [{ filters: [], terms: [] }]
    let excludeNext = false

    while (index < words.length) {
      const word = words[index]

      if (isParen(ctx, word)) {
        if (word.text === ")" && depth > 0) return groups
        index++
        excludeNext = false
        // A `)` that closes nothing is skipped
        if (word.text === ")") continue
        const inner = readAny(depth + 1)
        // Past the closing `)`, if it was typed
        index++
        groups = combineGroups(groups, inner)
        continue
      }

      if (isOr(ctx, word)) return groups

      const part = parts[index]
      index++

      if (isNot(ctx, word)) {
        excludeNext = true
        continue
      }

      const exclude = excludeNext
      excludeNext = false

      // `AND` adds nothing: everything in a group must match anyway
      if (ctx.logicalSet.has(word.text)) continue

      if (!part) {
        const term = unquote(word.text)
        if (!term) continue
        result.terms.push(term)
        for (const group of groups) group.terms.push(term)
        continue
      }

      if (!part.filter || !part.value || !isValidWord(part)) continue

      const { operator, items } = readValues(part.filter, part.value, part.operator)
      const values = items.map(unquote)

      const filter: ParsedFilter = {
        key: part.filter.name,
        operator,
        value: part.filter.multiple ? values.join(",") : unquote(part.value),
        values,
        // `NOT -is:open` cancels out
        negated: part.negated !== exclude,
      }
      result.filters.push(filter)
      for (const group of groups) group.filters.push(filter)
    }

    return groups
  }

  result.groups = readAny(0)
  return result
}

/** Every pairing of the groups on each side: `(a OR b) (c OR d)` is `a c`, `a d`, `b c` or `b d` */
function combineGroups(left: ParsedGroup[], right: ParsedGroup[]): ParsedGroup[] {
  const groups: ParsedGroup[] = []
  for (const a of left) {
    for (const b of right) {
      groups.push({ filters: [...a.filters, ...b.filters], terms: [...a.terms, ...b.terms] })
    }
  }
  return groups
}
