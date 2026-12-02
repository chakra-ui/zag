type Root = Document | ShadowRoot | Element | null | undefined

export function queryAll<T extends Element = HTMLElement>(root: Root, selector: string) {
  return Array.from(root?.querySelectorAll<T>(selector) ?? [])
}

export function query<T extends Element = HTMLElement>(root: Root, selector: string) {
  return root?.querySelector<T>(selector) ?? null
}

// control characters are what a CSS string must escape
// oxlint-disable-next-line no-control-regex
const SELECTOR_STRING_RE = /[\x00-\x1f\x7f"\\]/g

/**
 * Escapes a value for a double-quoted selector string, like `[data-value="…"]`, the way browsers serialize
 * CSS strings: quotes and backslashes get a backslash, control characters a hex escape.
 */
export function escapeSelectorValue(value: string | number | null | undefined): string {
  return String(value).replace(SELECTOR_STRING_RE, (char) =>
    char === '"' || char === "\\" ? `\\${char}` : `\\${char.charCodeAt(0).toString(16)} `,
  )
}
