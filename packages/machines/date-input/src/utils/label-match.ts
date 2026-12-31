export interface LabelMatchOptions {
  labels: string[]
  typed: string
  input: string
}

export interface LabelMatch {
  index: number
  typed: string
  done: boolean
}

const NON_LETTER_REGEX = /[^\p{L}\p{M}]/gu

// Dots and spaces are optional, so "ie" finds "i. e."
const toLetters = (text: string) => text.toLowerCase().replace(NON_LETTER_REGEX, "")

/** Not `done` while another letter could pick a different label. Starts over from `input` when nothing matches. */
export function matchLabel(options: LabelMatchOptions): LabelMatch | undefined {
  const { labels, input } = options
  const names = labels.map(toLetters)

  const find = (typed: string): LabelMatch | undefined => {
    const letters = toLetters(typed)
    if (!letters) return
    const matches = names.filter((name) => name.startsWith(letters))
    if (!matches.length) return
    const name = matches.includes(letters) ? letters : matches[0]
    return { index: names.indexOf(name), typed, done: matches.every((match) => match === name) }
  }

  return find(options.typed + input) ?? find(input)
}
