import { getDefaultLocale } from "./locale"
import type { Locale } from "./locale"

export interface LocaleOptions {
  /**
   * Reported when the browser's language is missing or invalid, like on the server
   * @default "en-US"
   */
  locale?: string | undefined
  /**
   * The root node, so the right window is listened to inside iframes
   */
  getRootNode?: (() => ShadowRoot | Document | Node) | undefined
  /**
   * Called with the locale right away, then whenever it changes
   */
  onLocaleChange?: ((locale: Locale) => void) | undefined
}

export function trackLocale(options: LocaleOptions = {}) {
  const { locale: fallback, getRootNode, onLocaleChange } = options

  let current = getDefaultLocale(fallback)
  onLocaleChange?.(current)

  const node = getRootNode?.()
  const doc = node?.nodeType === 9 ? (node as Document) : node?.ownerDocument
  const win = doc?.defaultView ?? (typeof window !== "undefined" ? window : undefined)
  if (!win) return () => {}

  // the event also fires when the language list changes but the first one doesn't
  const handleLanguageChange = () => {
    const next = getDefaultLocale(fallback)
    if (next.locale === current.locale) return
    current = next
    onLocaleChange?.(next)
  }

  win.addEventListener("languagechange", handleLanguageChange)

  return () => {
    win.removeEventListener("languagechange", handleLanguageChange)
  }
}
