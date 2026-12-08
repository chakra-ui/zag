export type StorageKind = "local" | "session" | "cookie"

export interface StorageOptions<T> {
  /** The key the value is saved under: the storage key, or the cookie's name */
  key: string
  /** The value when nothing is saved, the saved value doesn't load, or storage is blocked */
  defaultValue: T
  /**
   * Turns a value into the string that's saved.
   * Defaults by `defaultValue`'s type: strings as is, numbers and booleans as text, anything else as JSON.
   */
  serialize?: ((value: T) => string) | undefined
  /** Reads a saved string. Throw or return `undefined` to fall back to `defaultValue`. */
  deserialize?: ((raw: string) => T | undefined) | undefined
  /**
   * Whether to follow changes made in other tabs
   * @default true
   */
  sync?: boolean | undefined
}

export interface CookieStorageOptions<T> extends StorageOptions<T> {
  /**
   * How long the cookie lasts, in seconds
   * @default 31536000
   */
  maxAge?: number | undefined
  /**
   * The cookie's path
   * @default "/"
   */
  path?: string | undefined
  /**
   * The cookie's domain. Defaults to the current host
   */
  domain?: string | undefined
  /**
   * When the browser sends the cookie on cross-site requests
   * @default "lax"
   */
  sameSite?: "lax" | "strict" | "none" | undefined
  /**
   * Whether the cookie is sent over HTTPS only. Defaults to `true` on HTTPS pages
   */
  secure?: boolean | undefined
}

export interface ValueStorage<T> {
  readonly key: string
  readonly kind: StorageKind
  /** Whether saving appears to work here. A later write can still fail. */
  available: () => boolean
  /** The saved value, or `defaultValue`. Returns the same object until the saved string changes. */
  get: () => T
  /** Saves a value. Returns `false` when the write fails. */
  set: (value: T) => boolean
  /** Removes the saved value. Returns `false` when the write fails. */
  remove: () => boolean
  /** Decodes a saved string the same way `get()` does, like one read from a database */
  parse: (raw: string | null | undefined) => T
  /**
   * `defaultValue`. Pass it as `useSyncExternalStore`'s third argument, or pass the value the server
   * rendered with instead.
   */
  getServerValue: () => T
  /**
   * Calls the listener when the value changes, from this page or another tab.
   * It isn't called with the starting value. Returns the function that stops it.
   */
  subscribe: (listener: (value: T) => void) => VoidFunction
}

export interface WebValueStorage<T> extends ValueStorage<T> {
  /**
   * An inline script to render right after an element. It copies the saved string onto the element's
   * `data-*` attribute before hydration, so CSS can show it on the first paint.
   */
  script: (options: StorageScriptOptions) => string
}

/** A cookie object with `get(name)`, as most server frameworks hand one to a request */
export interface CookieJar {
  get: (name: string) => string | { value?: string | undefined } | null | undefined
}

export interface CookieValueStorage<T> extends ValueStorage<T> {
  /**
   * Reads the value on the server, from the request's `Cookie` header or the framework's cookie object.
   * Nothing is kept on the storage, so it's safe to share between requests.
   */
  read: (source: string | CookieJar | null | undefined) => T
}

export interface StorageScriptOptions {
  /** The attribute to set, like `data-density` */
  attribute: `data-${string}`
  /** The saved strings the script may write; anything else leaves the attribute as rendered */
  values: readonly string[]
}

/** Where a storage reads and writes its raw string */
export interface StorageArea {
  available: () => boolean
  read: () => string | null
  write: (raw: string | null) => boolean
  /** Hears changes made outside this page, like another tab */
  watch: (notify: VoidFunction) => VoidFunction
}
