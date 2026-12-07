import type { Token } from "./types"

const SPACE_RE = /\s/

/** Same as `/\s/`, with a fast path for ASCII so scanning doesn't run a regex per character */
function isSpaceCode(code: number) {
  if (code === 32 || (code >= 9 && code <= 13)) return true
  return code > 127 && SPACE_RE.test(String.fromCharCode(code))
}

export const isSpace = (char: string | undefined) => char !== undefined && isSpaceCode(char.charCodeAt(0))

export interface Word {
  text: string
  start: number
  end: number
}

/** Splits on whitespace outside double quotes. With `parens`, each `(` and `)` outside quotes is a word of its own. */
export function scanWords(value: string, parens = false): Word[] {
  const words: Word[] = []
  let index = 0

  const length = value.length

  while (index < length) {
    if (isSpaceCode(value.charCodeAt(index))) {
      index++
      continue
    }

    const start = index
    let quoted = false

    if (parens && isParenCode(value.charCodeAt(index))) {
      index++
      words.push({ text: value[start], start, end: index })
      continue
    }

    while (index < length) {
      const code = value.charCodeAt(index)
      // Inside quotes, a backslash escapes the next character: `"say \"hi\""`
      if (quoted && code === 92) {
        index += 2
        continue
      }
      if (code === 34) quoted = !quoted
      else if (!quoted && (isSpaceCode(code) || (parens && isParenCode(code)))) break
      index++
    }
    index = Math.min(index, length)

    words.push({ text: value.slice(start, index), start, end: index })
  }

  return words
}

/** One `text` token per word */
export function tokenizeWords(value: string): Token[] {
  return fillTokenGaps(
    value,
    scanWords(value).map((word) => ({ type: "text", value: word.text, start: word.start, end: word.end })),
  )
}

/** Covers the whole text: gaps between tokens become `space` or `text` tokens */
export function fillTokenGaps(value: string, tokens: Token[]): Token[] {
  // Tokenizers usually return tokens in order: skip the copy and sort then
  const sorted = isSorted(tokens) ? tokens : [...tokens].sort((a, b) => a.start - b.start)
  const result: Token[] = []
  let offset = 0

  const pushGap = (end: number) => {
    if (end <= offset) return
    const text = value.slice(offset, end)
    result.push({ type: isBlank(text) ? "space" : "text", value: text, start: offset, end })
  }

  for (const token of sorted) {
    if (token.start < offset || token.end > value.length) continue
    pushGap(token.start)
    result.push(token)
    offset = token.end
  }

  pushGap(value.length)
  return result
}

/** The non-space token the caret is in, or the one it just finished */
export function getActiveToken(tokens: Token[], caret: number): Token | null {
  let ending: Token | null = null
  let starting: Token | null = null

  for (const token of tokens) {
    if (token.type === "space") continue
    if (token.start < caret && caret < token.end) return token
    if (token.end === caret) ending = token
    if (token.start === caret) starting = token
  }

  return ending ?? starting
}

/** The last non-space token before the active token, or before the caret */
export function getPreviousToken(tokens: Token[], caret: number, active: Token | null): Token | null {
  const before = active ? active.start : caret
  let previous: Token | null = null

  for (const token of tokens) {
    if (token.end > before) break
    if (token.type !== "space") previous = token
  }

  return previous
}

const isParenCode = (code: number) => code === 40 || code === 41

function isSorted(tokens: Token[]) {
  for (let i = 1; i < tokens.length; i++) {
    if (tokens[i].start < tokens[i - 1].start) return false
  }
  return true
}

function isBlank(text: string) {
  for (let i = 0; i < text.length; i++) {
    if (!isSpaceCode(text.charCodeAt(i))) return false
  }
  return true
}
