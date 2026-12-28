import { normalizeSpan } from "./normalize-span"
import { escapeRegex } from "./escape-regex"
import type { HighlightChunk, HighlightWordProps } from "./types"
import { wholeWord } from "./whole-word"

export function highlightFirst(props: HighlightWordProps): HighlightChunk[] {
  const { text, query, ignoreCase, exactMatch } = props

  if (!query) {
    return [{ text, match: false }]
  }

  const pattern = escapeRegex(query as string)
  // Match the original text: lowercasing can change its length (e.g. "İ") and shift the offsets
  const regex = new RegExp(exactMatch ? wholeWord(pattern) : pattern, ignoreCase ? "iu" : "u")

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
