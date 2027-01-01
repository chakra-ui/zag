import { createFilter, type FilterReturn } from "./filter"

let filter: FilterReturn | undefined

/* -----------------------------------------------------------------------------
 * Session: the keys typed so far
 * -----------------------------------------------------------------------------*/

export interface TypeaheadOptions {
  /**
   * How long to wait before the typed keys reset, in ms
   * @default 350
   */
  timeout?: number | undefined
}

type TypeaheadWindow = Pick<Window, "setTimeout" | "clearTimeout">

export interface Typeahead {
  /** Adds a typed key and restarts the timer. Returns the text typed so far, or `""` when the key is ignored */
  type: (key: string, win?: TypeaheadWindow) => string
  /** Whether the user is in the middle of typing, so a space continues the word */
  typing: () => boolean
  /** Forgets the typed keys and cancels the timer */
  reset: () => void
}

export function createTypeahead(options: TypeaheadOptions = {}): Typeahead {
  const { timeout = 350 } = options
  let query = ""
  let timer: number | undefined
  let timerWin: TypeaheadWindow = globalThis

  function reset() {
    query = ""
    timerWin.clearTimeout(timer)
    timer = undefined
  }

  return {
    type(key, win = globalThis) {
      // a space only counts inside a word; on its own it selects
      if (key.length !== 1 || (key === " " && !query)) return ""
      timerWin.clearTimeout(timer)
      timerWin = win
      timer = win.setTimeout(reset, timeout)
      query += key
      return query
    },
    typing: () => query !== "",
    reset,
  }
}

/** Whether a keydown can be typed: one printable character, without Ctrl, Meta or Alt */
export const isTypeaheadKey = (event: Pick<KeyboardEvent, "key" | "ctrlKey" | "metaKey" | "altKey">) =>
  event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey

/* -----------------------------------------------------------------------------
 * Lookup: no state, no timers
 * -----------------------------------------------------------------------------*/

export interface FindByTextOptions<T> {
  /** The index of the active item, like the highlighted one, or -1 */
  activeIndex: number
  /** The text an item is matched against */
  itemToString: (item: T) => string
  /** Whether an item is skipped */
  isItemDisabled?: ((item: T) => boolean) | undefined
}

/**
 * The next item whose text starts with `query`, ignoring case and accents. One key moves past the active item;
 * a longer query may stay on it. A repeated key, like `"bb"`, first tries the whole query, then steps through the
 * items starting with that letter.
 */
export function findByText<T>(items: readonly T[], query: string, options: FindByTextOptions<T>): T | undefined {
  const { activeIndex, itemToString, isItemDisabled } = options
  if (!query || !items.length) return undefined

  filter ??= createFilter({ sensitivity: "base" })

  const scan = (text: string, start: number, skipActive: boolean) => {
    for (let i = 0; i < items.length; i++) {
      const index = (start + i) % items.length
      if (skipActive && index === activeIndex) continue
      const item = items[index]
      if (isItemDisabled?.(item)) continue
      if (filter!.startsWith(itemToString(item).trim(), text)) return item
    }
    return undefined
  }

  const chars = Array.from(query)
  const stay = Math.max(activeIndex, 0)
  const next = activeIndex < 0 ? 0 : activeIndex + 1

  if (chars.length === 1) return scan(query, next, true)

  const repeated = chars.every((char) => char === chars[0])
  if (repeated) return scan(query, stay, false) ?? scan(chars[0], next, true)

  return scan(query, stay, false)
}
