import { normalizeSpan } from "./normalize-span"
import { escapeRegex } from "./escape-regex"
import { foldDottedI, unfoldRanges } from "./fold-dotted-i"
import type { HighlightChunk, HighlightWordProps } from "./types"
import { wholeWord } from "./whole-word"

const buildRegex = (queryProp: string[], flags: string, exactMatch: boolean | undefined): RegExp => {
  // Longest first, so a query that is a prefix of another does not win the alternation
  const pattern = [...queryProp]
    .sort((a, b) => b.length - a.length)
    .map((text) => escapeRegex(text))
    .join("|")

  return exactMatch ? new RegExp(wholeWord(pattern), `${flags}u`) : new RegExp(`(${pattern})`, flags)
}

const getRegexFlags = (ignoreCase: boolean | undefined, matchAll = true): string =>
  `${ignoreCase ? "i" : ""}${matchAll ? "g" : ""}`

export function highlightMultiple(props: HighlightWordProps): HighlightChunk[] {
  const { text, query, ignoreCase, matchAll, exactMatch } = props

  const queries = (Array.isArray(query) ? query : [query]).filter(Boolean)

  if (queries.length === 0) {
    return [{ text, match: false }]
  }

  const flags = getRegexFlags(ignoreCase, matchAll)
  const regex = buildRegex(ignoreCase ? queries.map(foldDottedI) : queries, flags, exactMatch)

  const matches = [...(ignoreCase ? foldDottedI(text) : text).matchAll(regex)].map((match) => ({
    start: match.index || 0,
    end: (match.index || 0) + match[0].length,
  }))
  const spans = ignoreCase ? unfoldRanges(text, matches) : matches

  return normalizeSpan(spans, props.text.length).map((chunk) => ({
    text: props.text.slice(chunk.start, chunk.end),
    match: !!chunk.match,
  }))
}
