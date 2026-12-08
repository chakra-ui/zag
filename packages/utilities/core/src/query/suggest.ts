import type { FilterWord, GrammarContext, ReadQuery, ResolvedFilter } from "./context"
import { findWordIndex, isOr } from "./read"
import { isSpace } from "./tokens"
import type { CaretContext, Completion, FilterOperator, FilterValueOption, Suggestion } from "./types"
import { booleanIndex, booleanOptions, findListItem, getValueIndex, quote, splitList, unquote } from "./values"

const OPERATOR_DESCRIPTIONS: Record<FilterOperator, string> = {
  ">": "Greater than",
  ">=": "Greater than or equal",
  "<": "Less than",
  "<=": "Less than or equal",
}

/* -----------------------------------------------------------------------------
 * What the caret is completing
 * -----------------------------------------------------------------------------*/

export function getCompletion(ctx: GrammarContext, query: ReadQuery, caret: number): Completion {
  const { value } = query
  const index = findWordIndex(ctx, query, caret)
  if (index === -1) return { type: "key", start: caret, end: caret, query: "" }

  const word = query.words[index]
  const part = query.parts[index]

  // Before the separator, the key itself is being typed
  if (!part || caret < part.restStart) {
    const start = part ? part.keyStart : word.start + (ctx.negation && word.text[0] === "-" ? 1 : 0)
    const end = part ? part.restStart : word.end
    return { type: "key", start, end, query: value.slice(start, Math.max(start, caret)) }
  }

  const { filter } = part

  // An unknown key: offer the closest names in its place
  if (!filter) return { type: "key", start: part.keyStart, end: part.restStart, query: part.key }

  const wantsOperator = filter.operators.length > 0 && !part.operator && !part.value
  if (wantsOperator && filter.options.length === 0) {
    return { type: "operator", start: part.restStart, end: word.end, query: "", key: filter.name }
  }

  // In a list, only the item under the caret is replaced
  const item = filter.multiple ? findListItem(value, part.valueStart, word.end, caret) : null
  if (item && item.start > part.valueStart) {
    const typed = unquote(value.slice(item.start, Math.max(item.start, caret)))
    return { type: "value", start: item.start, end: item.end, query: typed, key: filter.name }
  }

  const end = item ? item.end : word.end
  const typed = unquote(value.slice(part.valueStart, Math.max(part.valueStart, caret)))
  return { type: "value", start: part.restStart, end, query: typed, key: filter.name }
}

/* -----------------------------------------------------------------------------
 * Suggestions
 * -----------------------------------------------------------------------------*/

export function getSuggestions(ctx: GrammarContext, query: ReadQuery, caret: number): Suggestion[] {
  const completion = getCompletion(ctx, query, caret)
  if (completion.type === "key") return getKeySuggestions(ctx, query, completion)

  const filter = completion.key ? ctx.filterByName.get(completion.key.toLowerCase()) : undefined
  if (!filter) return []

  if (completion.type === "operator") return getOperatorSuggestions(filter)
  if (completion.type !== "value") return []

  return getValueSuggestions(query, completion, filter, findPartAt(ctx, query, caret))
}

function getKeySuggestions(ctx: GrammarContext, query: ReadQuery, completion: Completion): Suggestion[] {
  const typed = completion.query.toLowerCase()
  const used = getUsedKeys(ctx, query, completion)
  const available = ctx.filters.filter((filter) => filter.repeatable || !used.has(filter.name))

  // Nothing starts with what was typed: it may be a typo, so offer the closest name
  let matching = available.filter((filter) => matchesKey(filter, typed))
  if (matching.length === 0 && typed) {
    const closest = ctx.findClosestKey(typed)
    matching = available.filter((filter) => filter.name === closest)
  }

  const keys = matching.map((filter): Suggestion => ({
    type: "key",
    value: `key:${filter.name}`,
    label: filter.name,
    description: filter.description,
    insert: `${filter.name}${ctx.separator}`,
    key: filter.name,
    match: getMatch(filter.lowerName, typed),
  }))

  // Logical words join terms, so they need one before them
  const before = query.value.slice(0, completion.start).trim()
  const hasTermBefore = before !== "" && !(ctx.parentheses && before.endsWith("("))
  if (!hasTermBefore) return keys

  const logical = ctx.logicalOperators
    .filter((operator) => operator.toLowerCase().startsWith(typed))
    .map((operator): Suggestion => ({
      type: "logical",
      value: `logical:${operator}`,
      label: operator,
      insert: operator,
      match: getMatch(operator, typed),
    }))

  return [...keys, ...logical]
}

function getOperatorSuggestions(filter: ResolvedFilter): Suggestion[] {
  return filter.operators.map((operator) => ({
    type: "operator",
    value: `operator:${filter.name}:${operator}`,
    label: operator,
    description: OPERATOR_DESCRIPTIONS[operator],
    insert: operator,
    key: filter.name,
  }))
}

function getValueSuggestions(
  query: ReadQuery,
  completion: Completion,
  filter: ResolvedFilter,
  part: FilterWord | null,
): Suggestion[] {
  const typed = completion.query.toLowerCase()
  const values = filter.type === "boolean" && filter.options.length === 0 ? booleanOptions : filter.options

  // A later item of a list is inserted on its own, without the operator
  const inList = !!part && completion.start > part.restStart
  const operator = inList ? "" : (part?.operator ?? "")

  // Nothing typed yet: offer the comparisons next to the listed values
  const leading = !operator && !inList && !part?.value ? getOperatorSuggestions(filter) : []

  const picked = getPickedValues(query, completion, filter, part)
  const index = values === booleanOptions ? booleanIndex : getValueIndex(filter)
  const suggestions: Suggestion[] = []

  // A plain loop: a filter can list hundreds of values, and this runs on every keystroke
  for (let i = 0; i < values.length; i++) {
    const lowerValue = index.lowerValues[i]
    const lowerLabel = index.lowerLabels[i]

    // Fully typed or just picked: the list is waiting for a comma, not this value again
    if (picked.has(lowerValue) || (filter.multiple && lowerValue === typed)) continue
    if (typed && !lowerValue.includes(typed) && !lowerLabel?.includes(typed)) continue

    const suggestion = operator
      ? createValueSuggestion(filter, values[i], operator)
      : getCachedValueSuggestions(filter, values)[i]
    const match = getMatch(lowerLabel ?? lowerValue, typed)
    suggestions.push(match ? { ...suggestion, match } : suggestion)
  }

  return [...leading, ...suggestions]
}

/** The values already in a list, other than the item being edited: they drop out of suggestions */
function getPickedValues(query: ReadQuery, completion: Completion, filter: ResolvedFilter, part: FilterWord | null) {
  const picked = new Set<string>()
  if (!filter.multiple || !part) return picked

  for (const item of splitList(part.value)) {
    const itemStart = part.valueStart + item.start
    const editing =
      itemStart === completion.start || (itemStart === part.valueStart && completion.start === part.restStart)
    if (!editing) picked.add(unquote(item.text).toLowerCase())
  }

  return picked
}

function createValueSuggestion(filter: ResolvedFilter, option: FilterValueOption, operator: string): Suggestion {
  return {
    type: "value",
    value: `value:${filter.name}:${option.value}`,
    label: option.label ?? option.value,
    description: option.description,
    insert: `${operator}${quote(option.value, !!filter.multiple)}`,
    key: filter.name,
  }
}

function getCachedValueSuggestions(filter: ResolvedFilter, values: FilterValueOption[]) {
  filter.valueSuggestions ??= values.map((option) => createValueSuggestion(filter, option, ""))
  return filter.valueSuggestions
}

/* -----------------------------------------------------------------------------
 * Applying a suggestion
 * -----------------------------------------------------------------------------*/

export function applySuggestion(ctx: GrammarContext, query: ReadQuery, caret: number, item: Suggestion): CaretContext {
  const { value } = query
  const completion = getCompletion(ctx, query, caret)
  const before = value.slice(0, completion.start)
  const after = value.slice(completion.end)

  // Keys and operators wait for a value; finished terms get a space so the next one can start
  const finished = item.type === "value" || item.type === "logical"
  // In a list, leave the caret ready for a comma
  const filter = completion.key ? ctx.filterByName.get(completion.key.toLowerCase()) : undefined
  const continuesList = after[0] === "," || (item.type === "value" && !!filter?.multiple)
  // Before `)`, the group may go on: no space, and the caret stays inside
  const closesGroup = ctx.parentheses && after[0] === ")"

  const spacer = finished && !continuesList && !closesGroup && !isSpace(after[0]) ? " " : ""
  const insert = item.insert + spacer
  const skipSpace = finished && !continuesList && isSpace(after[0]) ? 1 : 0
  const nextCaret = before.length + insert.length + skipSpace

  return { value: before + insert + after, caret: Math.min(nextCaret, before.length + insert.length + after.length) }
}

/* -----------------------------------------------------------------------------
 * Helpers
 * -----------------------------------------------------------------------------*/

function findPartAt(ctx: GrammarContext, query: ReadQuery, caret: number) {
  const index = findWordIndex(ctx, query, caret)
  return index === -1 ? null : query.parts[index]
}

/** Filters already in the query drop out of key suggestions, unless they're `repeatable` */
function getUsedKeys(ctx: GrammarContext, query: ReadQuery, completion: Completion) {
  const { words, parts } = query
  const used = new Set<string>()
  const orStarts = words.filter((word) => isOr(ctx, word)).map((word) => word.start)

  for (let i = 0; i < words.length; i++) {
    const word = words[i]
    // The word being edited doesn't count as used
    if (word.start <= completion.start && completion.end <= word.end) continue
    const filter = parts[i]?.filter
    if (!filter) continue

    // `is:open OR is:` asks for another `is`: an `OR` in between starts a new set of filters
    const from = Math.min(word.start, completion.start)
    const to = Math.max(word.start, completion.start)
    if (orStarts.some((start) => from < start && start < to)) continue

    used.add(filter.name)
  }

  return used
}

function matchesKey(filter: ResolvedFilter, typed: string) {
  if (!typed) return true
  if (filter.lowerName.startsWith(typed)) return true
  return filter.lowerAliases.some((alias) => alias.startsWith(typed))
}

/** Where the typed text is in a lowercased label */
function getMatch(lowerLabel: string, typed: string) {
  if (!typed) return undefined
  const start = lowerLabel.indexOf(typed)
  return start === -1 ? undefined : { start, end: start + typed.length }
}
