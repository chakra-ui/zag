import { createCollator } from "../i18n/collator"
import { createSegmenter } from "../i18n/segmenter"

const PUNCTUATION = /\p{P}/gu
const MAX = "\uFFFF"

export interface FilterReturn {
  /** Whether `string` starts with `substring` */
  startsWith(string: string, substring: string): boolean
  /** Whether `string` ends with `substring` */
  endsWith(string: string, substring: string): boolean
  /** Whether `string` contains `substring` */
  contains(string: string, substring: string): boolean
  /** How much of `string` its matching start covers, or -1. Can differ from `substring.length` (`"ß"` and `"ss"`) */
  prefixLength(string: string, substring: string): number
}

export interface FilterOptions extends Intl.CollatorOptions {
  /**
   * The locale to compare strings in
   * @default "en-US"
   */
  locale?: string | undefined
}

/**
 * Creates locale-aware string matchers backed by `Intl.Collator`.
 * With `sensitivity: "base"`, they ignore case and accents.
 */
export function createFilter(options?: FilterOptions): FilterReturn {
  const { locale = "en-US", ...rest } = options || {}
  const collator = createCollator(locale, { usage: "search", ...rest })
  const ignorePunctuation = collator.resolvedOptions().ignorePunctuation

  function normalize(string: string) {
    string = string.normalize("NFC")
    if (ignorePunctuation) string = string.replace(PUNCTUATION, "")
    return string
  }

  function prefixLength(string: string, substring: string) {
    if (substring.length === 0) return 0
    const { compare } = collator

    let end = substring.length
    const head = string.slice(0, end)
    const order = compare(head, substring)
    if (order !== 0) {
      // a match of another length (`"ß"` and `"ss"`) sorts between the query and the query + MAX
      if (order < 0 ? compare(string, substring) < 0 : compare(head, substring + MAX) >= 0) return -1
      let low = order < 0 ? end : -1
      let high = order < 0 ? string.length : end
      while (low + 1 < high) {
        const mid = (low + high) >> 1
        if (compare(string.slice(0, mid), substring) < 0) low = mid
        else high = mid
      }
      end = high
      if (compare(string.slice(0, end), substring) !== 0) return -1
    }

    const next = characterEnd(string, end)
    return next === end || compare(string.slice(0, next), substring) === 0 ? next : -1
  }

  function startsWith(string: string, substring: string) {
    return prefixLength(string, substring) !== -1
  }

  function characterEnd(string: string, index: number) {
    if (index === 0 || !(string.charCodeAt(index) >= 0x80)) return index
    const { index: start, segment } = createSegmenter(locale).segment(string).containing(index)!
    return start === index ? index : start + segment.length
  }

  function endsWith(string: string, substring: string) {
    if (substring.length === 0) return true
    string = normalize(string)
    substring = normalize(substring)
    return collator.compare(string.slice(-substring.length), substring) === 0
  }

  function contains(string: string, substring: string) {
    if (substring.length === 0) return true
    string = normalize(string)
    substring = normalize(substring)
    // equal text always compares equal, so skip the scan on an exact hit
    if (string.includes(substring)) return true
    for (let scan = 0; scan + substring.length <= string.length; scan++) {
      if (collator.compare(substring, string.slice(scan, scan + substring.length)) === 0) return true
    }
    return false
  }

  return { startsWith, endsWith, contains, prefixLength }
}
