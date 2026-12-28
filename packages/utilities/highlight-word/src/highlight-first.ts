import { normalizeSpan } from "./normalize-span"
import { escapeRegex } from "./escape-regex"
import { foldDottedI, unfoldRanges } from "./fold-dotted-i"
import type { HighlightChunk, HighlightWordProps } from "./types"
import { wholeWord } from "./whole-word"

export function highlightFirst(props: HighlightWordProps): HighlightChunk[] {
  const { text, query, ignoreCase, exactMatch } = props

  if (!query) {
    return [{ text, match: false }]
  }

  const pattern = escapeRegex(ignoreCase ? foldDottedI(query as string) : (query as string))
  const regex = new RegExp(exactMatch ? wholeWord(pattern) : pattern, ignoreCase ? "iu" : "u")

  const match = (ignoreCase ? foldDottedI(text) : text).match(regex)
  if (!match || match.index === undefined) {
    return [{ text, match: false }]
  }

  const start = match.index
  const end = start + match[0].length
  const spans = ignoreCase ? unfoldRanges(text, [{ start, end }]) : [{ start, end }]

  return normalizeSpan(spans, text.length).map((chunk) => ({
    text: text.slice(chunk.start, chunk.end),
    match: !!chunk.match,
  }))
}
