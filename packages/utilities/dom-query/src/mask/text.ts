const HAS_FULL_WIDTH = /[！-～]/
const FULL_WIDTH = /[！-～]/g

/** Turns full-width forms (`１２３`, `ＡＢ`), which East Asian keyboards type, into their ASCII characters */
export function toHalfWidth(text: string) {
  if (!HAS_FULL_WIDTH.test(text)) return text
  return text.replace(FULL_WIDTH, (char) => String.fromCharCode(char.charCodeAt(0) - 0xfee0))
}
