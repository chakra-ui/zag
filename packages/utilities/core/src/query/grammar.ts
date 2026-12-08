import type { GrammarContext, ResolvedFilter } from "./context"
import { parseQuery } from "./parse"
import { createReader } from "./read"
import { applySuggestion, getCompletion, getSuggestions } from "./suggest"
import { tokenizeQuery } from "./tokenize"
import { createKeyMatcher } from "./typos"
import type { FilterConfig, FilterOperator, Grammar, GrammarOptions, ParsedQuery, QueryError, Token } from "./types"
import { validateQuery } from "./validate"

const DEFAULT_OPERATORS: FilterOperator[] = [">", ">=", "<", "<="]

/**
 * Builds a tokenizer, suggestions, validation and a parser for `key:value` queries.
 */
export function createGrammar(options: GrammarOptions): Grammar {
  const filters = Object.entries(options.filters).map(([name, config]) => resolveFilter(name, config))

  const filterByName = new Map<string, ResolvedFilter>()
  for (const filter of filters) {
    filterByName.set(filter.lowerName, filter)
    for (const alias of filter.lowerAliases) filterByName.set(alias, filter)
  }

  const logicalOperators = options.logicalOperators ?? []

  const ctx: GrammarContext = {
    separator: options.separator ?? ":",
    negation: options.negation ?? true,
    parentheses: options.parentheses ?? false,
    logicalOperators,
    logicalSet: new Set(logicalOperators),
    filters,
    filterByName,
    findClosestKey: createKeyMatcher(filterByName),
  }

  const read = createReader(ctx)

  // The machine and the app ask about the same text several times per keystroke: answer each once
  let lastTokens: { value: string; tokens: Token[] } | null = null
  let lastErrors: { value: string; errors: QueryError[] } | null = null
  let lastParse: { value: string; result: ParsedQuery } | null = null

  return {
    tokenize(value) {
      if (lastTokens?.value !== value) lastTokens = { value, tokens: tokenizeQuery(ctx, read(value)) }
      return lastTokens.tokens
    },
    validate(value) {
      if (lastErrors?.value !== value) lastErrors = { value, errors: validateQuery(ctx, read(value)) }
      return lastErrors.errors
    },
    parse(value) {
      if (lastParse?.value !== value) lastParse = { value, result: parseQuery(ctx, read(value)) }
      return lastParse.result
    },
    getCompletion({ value, caret }) {
      return getCompletion(ctx, read(value), caret)
    },
    getSuggestions({ value, caret }) {
      return getSuggestions(ctx, read(value), caret)
    },
    applySuggestion({ value, caret, item }) {
      return applySuggestion(ctx, read(value), caret, item)
    },
  }
}

function resolveFilter(name: string, config: FilterConfig): ResolvedFilter {
  const options = (config.values ?? []).map((option) => (typeof option === "string" ? { value: option } : option))
  const comparable = config.type === "number" || config.type === "date"
  const operators = comparable ? (config.operators ?? DEFAULT_OPERATORS) : []

  return {
    ...config,
    name,
    options,
    operators,
    operatorsByLength: [...operators].sort((a, b) => b.length - a.length),
    lowerName: name.toLowerCase(),
    lowerAliases: (config.aliases ?? []).map((alias) => alias.toLowerCase()),
  }
}
