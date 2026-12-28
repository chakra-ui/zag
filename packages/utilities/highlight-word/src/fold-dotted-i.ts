const DOTTED_I = /İ/g

/** Lowercases "İ", the only letter that gets longer: "i" and a combining dot */
export const foldDottedI = (text: string): string => text.replace(DOTTED_I, "i\u0307")

/** Maps ranges in `foldDottedI(text)` back to `text`, taking in any "İ" they touch */
export function unfoldRanges(text: string, ranges: Array<{ start: number; end: number }>) {
  const indexes: number[] = []
  for (let i = 0; i < text.length; i++) {
    indexes.push(i)
    if (text[i] === "İ") indexes.push(i)
  }
  return ranges.map(({ start, end }) => ({ start: indexes[start], end: indexes[end - 1] + 1 }))
}
