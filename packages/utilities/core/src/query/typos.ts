import type { ResolvedFilter } from "./context"

/**
 * Finds the closest filter name to a mistyped key, if one is close enough. Answers are kept: a typo stays in the text
 * for many keystrokes.
 */
export function createKeyMatcher(filterByName: Map<string, ResolvedFilter>) {
  const answers = new Map<string, string | undefined>()

  return function findClosestKey(key: string) {
    const lower = key.toLowerCase()
    if (answers.has(lower)) return answers.get(lower)

    let limit = lower.length <= 3 ? 1 : 2
    let best: string | undefined

    for (const [name, filter] of filterByName) {
      // The distance is at least the difference in length: skip the work when that's already too far
      if (Math.abs(name.length - lower.length) > limit) continue
      const distance = editDistance(lower, name, limit)
      if (distance > limit) continue
      best = filter.name
      // Only a closer name can replace it now
      limit = distance - 1
      if (limit < 0) break
    }

    if (answers.size > 100) answers.clear()
    answers.set(lower, best)
    return best
  }
}

/** Levenshtein distance, stopping early once every path is past `limit` */
function editDistance(a: string, b: string, limit: number) {
  let previous = new Uint16Array(b.length + 1)
  let current = new Uint16Array(b.length + 1)
  for (let j = 0; j <= b.length; j++) previous[j] = j

  for (let i = 1; i <= a.length; i++) {
    current[0] = i
    let rowMin = i
    const code = a.charCodeAt(i - 1)

    for (let j = 1; j <= b.length; j++) {
      const cost = code === b.charCodeAt(j - 1) ? 0 : 1
      const value = Math.min(previous[j] + 1, current[j - 1] + 1, previous[j - 1] + cost)
      current[j] = value
      if (value < rowMin) rowMin = value
    }

    if (rowMin > limit) return limit + 1
    const swap = previous
    previous = current
    current = swap
  }

  return previous[b.length]
}
