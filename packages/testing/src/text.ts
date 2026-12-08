import type { ElementSnapshot, RootFilter, SerializedTextMatch, TextMatch, TextMatchOptions } from "./types"
import type { SerializedRootFilter } from "./in-page"

export function serializeTextMatch(match: TextMatch, options: TextMatchOptions = {}): SerializedTextMatch {
  if (match instanceof RegExp) return { kind: "regexp", source: match.source, flags: match.flags }
  return { kind: "string", value: match, exact: !!options.exact }
}

export function serializeRootFilter({ testId, label, text, exact }: RootFilter): SerializedRootFilter {
  return {
    testId,
    label: label != null ? serializeTextMatch(label, { exact }) : undefined,
    text: text != null ? serializeTextMatch(text, { exact }) : undefined,
  }
}

export function formatTextMatch(match: TextMatch) {
  return match instanceof RegExp ? String(match) : JSON.stringify(match)
}

export function formatRootFilter({ testId, label, text, exact }: RootFilter) {
  const parts = [
    testId != null ? `testId: ${JSON.stringify(testId)}` : null,
    label != null ? `label: ${formatTextMatch(label)}` : null,
    text != null ? `text: ${formatTextMatch(text)}` : null,
    exact ? "exact: true" : null,
  ]
  const shown = parts.filter(Boolean)
  return shown.length ? `Root { ${shown.join(", ")} }` : "Root (no filter)"
}

/** More than one element matched. Thrown at once, without retrying: waiting won't make the match unique */
export class AmbiguousMatchError extends Error {
  constructor(what: string, texts: string[]) {
    const list = texts.map((text) => `  - ${JSON.stringify(text)}`).join("\n")
    super(
      `${what} matches ${texts.length} elements:\n${list}\nUse a longer text, a RegExp, or { exact: true } to pick one`,
    )
    this.name = "AmbiguousMatchError"
  }
}

/** Elements whose accessible name matches: exact first, then a case-insensitive substring. For icon-only parts */
export function matchByName(elements: ElementSnapshot[], label: TextMatch, { exact }: TextMatchOptions) {
  if (label instanceof RegExp) return elements.filter((el) => label.test(el.name))
  const exactMatches = elements.filter((el) => el.name === label)
  if (exactMatches.length > 0 || exact) return exactMatches
  return elements.filter((el) => el.name.toLowerCase().includes(label.toLowerCase()))
}
