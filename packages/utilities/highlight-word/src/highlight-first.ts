import { normalizeSpan } from "./normalize-span"
import { escapeRegex } from "./escape-regex"
import type { HighlightChunk, HighlightWordProps } from "./types"
import { wholeWord } from "./whole-word"

export function highlightFirst(props: HighlightWordProps): HighlightChunk[] {
  const { text, query, ignoreCase, exactMatch } = props

  if (exactMatch) {
    const escapedQuery = escapeRegex(query as string)
    const regex = new RegExp(wholeWord(escapedQuery), ignoreCase ? "iu" : "u")

    const match = text.match(regex)
    if (!match || match.index === undefined) {
      return [{ text, match: false }]
    }

    const start = match.index
    const end = start + match[0].length
    const spans = [{ start, end }]

    return normalizeSpan(spans, text.length).map((chunk) => ({
      text: text.slice(chunk.start, chunk.end),
      match: !!chunk.match,
    }))
  }

  if (!query) {
    return [{ text, match: false }]
  }

  // Match on the original text: lowercasing can change length (e.g. "İ"), shifting offsets
  const match = ignoreCase ? text.match(new RegExp(escapeRegex(query as string), "iu")) : null
  const start = ignoreCase ? (match?.index ?? -1) : text.indexOf(query as string)

  if (start === -1) {
    return [{ text, match: false }]
  }

  const end = start + (match ? match[0].length : (query as string).length)
  const spans = [{ start, end }]

  return normalizeSpan(spans, text.length).map((chunk) => ({
    text: text.slice(chunk.start, chunk.end),
    match: !!chunk.match,
  }))
}
