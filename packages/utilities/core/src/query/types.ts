export interface Token {
  /**
   * What the token is, such as `key`, `value`, `text` or `paren`
   */
  type: string
  /**
   * The token's text, exactly as typed
   */
  value: string
  /**
   * The offset of the token's first character
   */
  start: number
  /**
   * The offset just past the token's last character
   */
  end: number
  /**
   * The filter the token belongs to, such as `is` for both halves of `is:open`
   */
  key?: string | undefined
  /**
   * Whether the token breaks the grammar, such as an unknown filter or value
   */
  invalid?: boolean | undefined
}

export type FilterType = "text" | "enum" | "number" | "date" | "boolean"

export type FilterOperator = ">" | ">=" | "<" | "<="

/**
 * How a parsed filter compares: an operator, `=` without one, or `..` for a range like `10..20`
 */
export type ParsedOperator = FilterOperator | "=" | ".."

export interface FilterValueOption {
  value: string
  label?: string | undefined
  description?: string | undefined
}

export interface FilterConfig {
  /**
   * What the filter accepts. `enum` and `boolean` reject other values; `text` accepts anything.
   * @default "text"
   */
  type?: FilterType | undefined
  /**
   * Shown next to the filter in suggestions
   */
  description?: string | undefined
  /**
   * The values to suggest. For `enum`, the only values allowed.
   */
  values?: Array<string | FilterValueOption> | undefined
  /**
   * The comparisons a `number` or `date` filter accepts, such as `comments:>5`
   * @default [">", ">=", "<", "<="]
   */
  operators?: FilterOperator[] | undefined
  /**
   * Accepts values the filter's `type` would reject, such as relative dates: `created:>7d`
   */
  validate?: ((value: string) => boolean) | undefined
  /**
   * Other names for the filter, such as `language` for `lang`
   */
  aliases?: string[] | undefined
  /**
   * Whether the filter can appear more than once. Used filters drop out of suggestions otherwise.
   * @default false
   */
  repeatable?: boolean | undefined
  /**
   * Whether one filter takes several values, separated by commas: `label:bug,docs`
   * @default false
   */
  multiple?: boolean | undefined
}

export interface GrammarOptions {
  /**
   * The filters the query accepts, by name
   */
  filters: Record<string, FilterConfig>
  /**
   * Words that join terms, matched in uppercase only. `OR` splits the query into groups, `NOT` excludes the filter
   * after it, and `AND` changes nothing since everything else must match anyway.
   * @default []
   */
  logicalOperators?: string[] | undefined
  /**
   * Whether `-key:value` excludes matches
   * @default true
   */
  negation?: boolean | undefined
  /**
   * The character between a filter and its value
   * @default ":"
   */
  separator?: string | undefined
  /**
   * Whether `(` and `)` group terms, as in `(is:open OR is:draft) label:bug`. Quote a value to keep a bracket in it.
   * @default false
   */
  parentheses?: boolean | undefined
}

export type SuggestionType = "key" | "operator" | "value" | "logical"

export interface Suggestion {
  type: SuggestionType
  /**
   * Unique across all suggestions, such as `value:is:open`
   */
  value: string
  label: string
  description?: string | undefined
  /**
   * The text the suggestion puts in the query
   */
  insert: string
  /**
   * The filter the suggestion belongs to
   */
  key?: string | undefined
  /**
   * The part of `label` that matches what was typed, to highlight it
   */
  match?: { start: number; end: number } | undefined
}

export interface Completion {
  /**
   * What the caret is completing. `none` after a value that takes no suggestions.
   */
  type: SuggestionType | "none"
  /**
   * The range a suggestion replaces
   */
  start: number
  end: number
  /**
   * The text typed so far, before the caret
   */
  query: string
  /**
   * The filter whose value or operator is being typed
   */
  key?: string | undefined
}

export interface ParsedFilter {
  key: string
  operator: ParsedOperator
  /**
   * The text after the key and operator, quotes removed: `bug`, `bug,docs` or `10..20`
   */
  value: string
  /**
   * What `value` holds: one value, each item of a `multiple` filter, or the two ends of a range
   */
  values: string[]
  negated: boolean
}

export interface ParsedGroup {
  filters: ParsedFilter[]
  terms: string[]
}

export interface ParsedQuery {
  /**
   * Every filter in the query
   */
  filters: ParsedFilter[]
  /**
   * Free-text terms, quotes removed
   */
  terms: string[]
  /**
   * The query split on `OR`, when it's a logical operator. Match any group; everything in a group must match.
   * Brackets are expanded: `(is:open OR is:draft) bug` gives `is:open bug` and `is:draft bug`.
   */
  groups: ParsedGroup[]
}

export type QueryErrorCode =
  | "unknown-key"
  | "missing-value"
  | "invalid-value"
  | "unmatched-paren"
  | "unclosed-paren"
  | "misplaced-not"

export interface QueryError {
  code: QueryErrorCode
  /**
   * The filter the error is about. Not set for bracket and `NOT` errors.
   */
  key?: string | undefined
  value?: string | undefined
  /**
   * For `invalid-value`, the values the filter accepts, when it lists them
   */
  expected?: string[] | undefined
  /**
   * For `unknown-key`, the closest filter name
   */
  suggestion?: string | undefined
  start: number
  end: number
}

export interface CaretContext {
  value: string
  caret: number
}

/**
 * `tokenize`, `validate` and `parse` return the same result for the same text, so don't mutate it.
 */
export interface Grammar {
  tokenize(value: string): Token[]
  getCompletion(context: CaretContext): Completion
  getSuggestions(context: CaretContext): Suggestion[]
  applySuggestion(details: CaretContext & { item: Suggestion }): CaretContext
  validate(value: string): QueryError[]
  parse(value: string): ParsedQuery
}
