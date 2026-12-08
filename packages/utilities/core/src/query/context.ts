import type { Word } from "./tokens"
import type { FilterConfig, FilterOperator, FilterValueOption, Suggestion } from "./types"

/** A filter with its options normalized and its names lowercased once */
export interface ResolvedFilter extends FilterConfig {
  name: string
  options: FilterValueOption[]
  operators: FilterOperator[]
  /** Longest first, so `>=` isn't read as `>` */
  operatorsByLength: FilterOperator[]
  lowerName: string
  lowerAliases: string[]
  /** Built on first use, so filters with many values cost nothing until they're typed */
  index?: ValueIndex | undefined
  /** Value suggestions without an operator, built on first use and reused */
  valueSuggestions?: Suggestion[] | undefined
}

export interface ValueIndex {
  lowerValues: string[]
  lowerLabels: Array<string | undefined>
  listed: Set<string>
}

/** What a word's text says, with offsets from its start. Shared by every word with the same text */
export interface WordShape {
  negated: boolean
  key: string
  keyOffset: number
  restOffset: number
  valueOffset: number
  filter: ResolvedFilter | undefined
  operator: FilterOperator | undefined
  value: string
  valid?: boolean | undefined
}

/** The parts of one `-key:>value` word, as offsets into the query */
export interface FilterWord {
  word: Word
  negated: boolean
  key: string
  keyStart: number
  /** Offset just past the separator */
  restStart: number
  filter: ResolvedFilter | undefined
  operator: FilterOperator | undefined
  valueStart: number
  value: string
  shape: WordShape
}

/** The words of one query, read once and shared by every call on the same text */
export interface ReadQuery {
  value: string
  words: Word[]
  /** The filter each word holds, or `null` for free text, logical words and brackets */
  parts: Array<FilterWord | null>
  /** Indexes of `)` words that close nothing */
  unmatched: Set<number>
  /** Indexes of `(` words never closed */
  unclosed: number[]
  /** Indexes of `NOT` words followed by something other than a filter */
  misplacedNot: Set<number>
}

/** The grammar's settings, shared by every part of it */
export interface GrammarContext {
  separator: string
  negation: boolean
  parentheses: boolean
  logicalOperators: string[]
  logicalSet: Set<string>
  filters: ResolvedFilter[]
  /** By lowercased name and alias */
  filterByName: Map<string, ResolvedFilter>
  findClosestKey: (key: string) => string | undefined
}
