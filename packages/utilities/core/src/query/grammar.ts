import { fillTokenGaps, isSpace, scanWords, type Word } from "./tokens"
import type {
  CaretContext,
  Completion,
  FilterConfig,
  FilterOperator,
  FilterValueOption,
  Grammar,
  GrammarOptions,
  ParsedFilter,
  ParsedGroup,
  ParsedOperator,
  ParsedQuery,
  QueryError,
  Suggestion,
  Token,
} from "./types"

const KEY_RE = /^[A-Za-z_][\w.-]*$/
const NUMBER_RE = /^-?\d+(\.\d+)?$/
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/
const HAS_SPACE_RE = /\s/
const ESCAPE_RE = /\\(["\\])/g
const ESCAPABLE_RE = /["\\]/g
const DEFAULT_OPERATORS: FilterOperator[] = [">", ">=", "<", "<="]

const OPERATOR_DESCRIPTIONS: Record<FilterOperator, string> = {
  ">": "Greater than",
  ">=": "Greater than or equal",
  "<": "Less than",
  "<=": "Less than or equal",
}

interface ResolvedFilter extends FilterConfig {
  name: string
  options: FilterValueOption[]
  operators: FilterOperator[]
  /* Lowercased once, so matching doesn't lowercase per keystroke */
  lowerName: string
  lowerAliases: string[]
  /** Built on first use, so filters with many values cost nothing until they're typed */
  index?: ValueIndex | undefined
  /** Value suggestions without an operator, built on first use and reused */
  valueSuggestions?: Suggestion[] | undefined
  /** Longest first, so `>=` isn't read as `>` */
  operatorsByLength: FilterOperator[]
}

interface ValueIndex {
  lowerValues: string[]
  lowerLabels: Array<string | undefined>
  listed: Set<string>
}

/** The parts of one `-key:>value` word, as offsets into the query */
interface FilterWord {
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

/** What a word's text says, with offsets from its start. Shared by every word with the same text */
interface WordShape {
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

/** The words of one query, read once and shared by every call on the same text */
interface ReadQuery {
  value: string
  words: Word[]
  parts: Array<FilterWord | null>
  /** Indexes of `)` words that close nothing */
  unmatched: Set<number>
  /** Indexes of `(` words never closed */
  unclosed: number[]
}

/**
 * Builds a tokenizer, suggestions, validation and a parser for `key:value` queries.
 */
export function createGrammar(options: GrammarOptions): Grammar {
  const separator = options.separator ?? ":"
  const negation = options.negation ?? true
  const logicalOperators = options.logicalOperators ?? []
  const parentheses = options.parentheses ?? false

  const filters: ResolvedFilter[] = Object.entries(options.filters).map(([name, config]) => {
    const values = (config.values ?? []).map((option) => (typeof option === "string" ? { value: option } : option))
    const operators = config.type === "number" || config.type === "date" ? (config.operators ?? DEFAULT_OPERATORS) : []
    return {
      ...config,
      name,
      options: values,
      operators,
      lowerName: name.toLowerCase(),
      lowerAliases: (config.aliases ?? []).map((alias) => alias.toLowerCase()),
      operatorsByLength: [...operators].sort((a, b) => b.length - a.length),
    }
  })

  const filterByName = new Map<string, ResolvedFilter>()
  for (const filter of filters) {
    filterByName.set(filter.lowerName, filter)
    for (const alias of filter.lowerAliases) filterByName.set(alias, filter)
  }

  const logicalSet = new Set(logicalOperators)

  // The machine and the app ask about the same text several times per keystroke: read it once
  let lastRead: ReadQuery | null = null
  let lastTokens: { value: string; tokens: Token[] } | null = null
  let lastErrors: { value: string; errors: QueryError[] } | null = null
  let lastParse: { value: string; result: ParsedQuery } | null = null

  function read(value: string): ReadQuery {
    if (lastRead?.value === value) return lastRead
    const words = scanWords(value, parentheses)
    const parts = words.map((word) => (logicalSet.has(word.text) || isParen(word) ? null : readFilterWord(word)))

    const unmatched = new Set<number>()
    const unclosed: number[] = []
    for (let i = 0; i < words.length; i++) {
      if (!isParen(words[i])) continue
      if (words[i].text === "(") unclosed.push(i)
      else if (unclosed.pop() === undefined) unmatched.add(i)
    }

    lastRead = { value, words, parts, unmatched, unclosed }
    return lastRead
  }

  function isParen(word: Word) {
    return parentheses && word.text.length === 1 && (word.text === "(" || word.text === ")")
  }

  function isOr(word: Word) {
    return word.text === "OR" && logicalSet.has("OR")
  }

  function findWordIndex({ words }: ReadQuery, caret: number) {
    // Words are in order: stop at the first one that ends at or after the caret
    for (let i = 0; i < words.length; i++) {
      // A bracket is never completed: the caret beside it belongs to the next word, or a new one
      if (words[i].end < caret || isParen(words[i])) continue
      return words[i].start <= caret ? i : -1
    }
    return -1
  }

  /* -----------------------------------------------------------------------------
   * Reading words
   * -----------------------------------------------------------------------------*/

  // Most words don't change between keystrokes: read each text once
  const shapes = new Map<string, WordShape | null>()

  function readShape(text: string): WordShape | null {
    const negated = negation && text.length > 1 && text.charCodeAt(0) === 45
    const keyOffset = negated ? 1 : 0
    const separatorIndex = text.indexOf(separator, keyOffset)
    if (separatorIndex <= keyOffset) return null

    const key = text.slice(keyOffset, separatorIndex)
    if (!KEY_RE.test(key)) return null

    const filter = filterByName.get(key.toLowerCase())
    const restOffset = separatorIndex + separator.length
    const rest = text.slice(restOffset)
    const operator = filter ? readOperator(rest, filter.operatorsByLength) : undefined

    return {
      negated,
      key,
      keyOffset,
      restOffset,
      valueOffset: restOffset + (operator?.length ?? 0),
      filter,
      operator,
      value: rest.slice(operator?.length ?? 0),
    }
  }

  function readFilterWord(word: Word): FilterWord | null {
    let shape = shapes.get(word.text)
    if (shape === undefined) {
      shape = readShape(word.text)
      if (shapes.size > 500) shapes.clear()
      shapes.set(word.text, shape)
    }
    if (!shape) return null

    return {
      word,
      negated: shape.negated,
      key: shape.key,
      keyStart: word.start + shape.keyOffset,
      restStart: word.start + shape.restOffset,
      filter: shape.filter,
      operator: shape.operator,
      valueStart: word.start + shape.valueOffset,
      value: shape.value,
      shape,
    }
  }

  /** Splits a value into the values it holds: the items of a list, the ends of a range, or itself */
  function readValues(filter: ResolvedFilter, raw: string, operator: FilterOperator | undefined) {
    if (filter.multiple) {
      return { operator: (operator ?? "=") as ParsedOperator, items: splitList(raw).map((item) => item.text) }
    }

    const range = !operator && (filter.type === "number" || filter.type === "date") ? raw.split("..") : []
    if (range.length === 2) return { operator: ".." as ParsedOperator, items: range }

    return { operator: (operator ?? "=") as ParsedOperator, items: [raw] }
  }

  function isValidItem(filter: ResolvedFilter, raw: string) {
    const value = unquote(raw)
    if (!value) return false

    const listed = getValueIndex(filter).listed.has(value.toLowerCase())
    if (listed || filter.validate?.(value)) return true

    switch (filter.type) {
      case "enum":
        return listed
      case "boolean":
        return value === "true" || value === "false"
      case "number":
        return NUMBER_RE.test(value)
      case "date":
        return listed || isCalendarDate(value)
      default:
        return true
    }
  }

  function isValidValue(filter: ResolvedFilter, raw: string, operator?: FilterOperator) {
    return readValues(filter, raw, operator).items.every((item) => isValidItem(filter, item))
  }

  function isValidWord(parts: FilterWord) {
    parts.shape.valid ??= !!parts.filter && isValidValue(parts.filter, parts.value, parts.operator)
    return parts.shape.valid
  }

  function getExpectedValues(filter: ResolvedFilter) {
    if (filter.type === "boolean" && filter.options.length === 0) return ["true", "false"]
    if (filter.type === "enum") return filter.options.map((option) => option.value)
    return undefined
  }

  // A typo stays in the text for many keystrokes: remember its answer
  const closestKeys = new Map<string, string | undefined>()

  /** The closest filter name to a mistyped key, if one is close enough */
  function findClosestKey(key: string) {
    const lower = key.toLowerCase()
    if (closestKeys.has(lower)) return closestKeys.get(lower)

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

    if (closestKeys.size > 100) closestKeys.clear()
    closestKeys.set(lower, best)
    return best
  }

  /* -----------------------------------------------------------------------------
   * Tokenize
   * -----------------------------------------------------------------------------*/

  function tokenizeWord(tokens: Token[], word: Word, parts: FilterWord | null, unmatched: boolean) {
    if (isParen(word)) {
      tokens.push({
        type: "paren",
        value: word.text,
        start: word.start,
        end: word.end,
        invalid: unmatched || undefined,
      })
      return
    }

    if (logicalSet.has(word.text)) {
      tokens.push({ type: "logical", value: word.text, start: word.start, end: word.end })
      return
    }

    if (!parts) {
      const type = word.text.charCodeAt(0) === 34 ? "phrase" : "text"
      tokens.push({ type, value: word.text, start: word.start, end: word.end })
      return
    }

    const { filter, operator } = parts
    const key = filter?.name ?? parts.key
    // No value yet: the word's last token carries the error, so it waits while it's being typed
    const missingValue = !!filter && !parts.value

    if (parts.negated) {
      tokens.push({ type: "negation", value: "-", start: word.start, end: parts.keyStart, key })
    }

    tokens.push({
      type: "key",
      value: word.text.slice(parts.keyStart - word.start, parts.restStart - word.start),
      start: parts.keyStart,
      end: parts.restStart,
      key,
      invalid: !filter || (missingValue && !operator) || undefined,
    })

    if (operator) {
      tokens.push({
        type: "operator",
        value: operator,
        start: parts.restStart,
        end: parts.valueStart,
        key,
        invalid: missingValue || undefined,
      })
    }

    if (parts.value) {
      tokens.push({
        type: "value",
        value: parts.value,
        start: parts.valueStart,
        end: word.end,
        key,
        invalid: (filter && !isValidWord(parts)) || undefined,
      })
    }
  }

  function tokenize(value: string): Token[] {
    if (lastTokens?.value === value) return lastTokens.tokens

    const query = read(value)
    const tokens: Token[] = []
    for (let i = 0; i < query.words.length; i++) {
      tokenizeWord(tokens, query.words[i], query.parts[i], query.unmatched.has(i))
    }

    lastTokens = { value, tokens: fillTokenGaps(value, tokens) }
    return lastTokens.tokens
  }

  /* -----------------------------------------------------------------------------
   * Complete
   * -----------------------------------------------------------------------------*/

  function getCompletion({ value, caret }: CaretContext): Completion {
    const text = read(value)
    const index = findWordIndex(text, caret)
    if (index === -1) return { type: "key", start: caret, end: caret, query: "" }

    const word = text.words[index]
    const parts = text.parts[index]

    // Before the separator, the key itself is being typed
    if (!parts || caret < parts.restStart) {
      const start = parts ? parts.keyStart : word.start + (negation && word.text[0] === "-" ? 1 : 0)
      const end = parts ? parts.restStart : word.end
      return { type: "key", start, end, query: value.slice(start, Math.max(start, caret)) }
    }

    const { filter } = parts

    // An unknown key: offer the closest names in its place
    if (!filter) return { type: "key", start: parts.keyStart, end: parts.restStart, query: parts.key }

    const wantsOperator = filter.operators.length > 0 && !parts.operator && !parts.value
    if (wantsOperator && filter.options.length === 0) {
      return { type: "operator", start: parts.restStart, end: word.end, query: "", key: filter.name }
    }

    // In a list, only the item under the caret is replaced
    const item = filter.multiple ? findListItem(value, parts.valueStart, word.end, caret) : null
    if (item && item.start > parts.valueStart) {
      const query = unquote(value.slice(item.start, Math.max(item.start, caret)))
      return { type: "value", start: item.start, end: item.end, query, key: filter.name }
    }

    const end = item ? item.end : word.end
    const query = unquote(value.slice(parts.valueStart, Math.max(parts.valueStart, caret)))
    return { type: "value", start: parts.restStart, end, query, key: filter.name }
  }

  function getSuggestions(context: CaretContext): Suggestion[] {
    const completion = getCompletion(context)
    const query = completion.query.toLowerCase()

    if (completion.type === "key") {
      const used = getUsedKeys(context, completion)
      const available = filters.filter((filter) => filter.repeatable || !used.has(filter.name))

      // Nothing starts with what was typed: it may be a typo, so offer the closest name
      let matching = available.filter((filter) => matchesKey(filter, query))
      if (matching.length === 0 && query) {
        const closest = findClosestKey(query)
        matching = available.filter((filter) => filter.name === closest)
      }

      const keys = matching.map((filter): Suggestion => ({
        type: "key",
        value: `key:${filter.name}`,
        label: filter.name,
        description: filter.description,
        insert: `${filter.name}${separator}`,
        key: filter.name,
        match: getMatch(filter.lowerName, query),
      }))

      const before = context.value.slice(0, completion.start).trim()
      const hasTermBefore = before !== "" && !(parentheses && before.endsWith("("))
      const logical = hasTermBefore
        ? logicalOperators
            .filter((operator) => operator.toLowerCase().startsWith(query))
            .map((operator): Suggestion => ({
              type: "logical",
              value: `logical:${operator}`,
              label: operator,
              insert: operator,
              match: getMatch(operator, query),
            }))
        : []

      return [...keys, ...logical]
    }

    const filter = completion.key ? filterByName.get(completion.key.toLowerCase()) : undefined
    if (!filter) return []

    const operatorSuggestions = filter.operators.map((operator): Suggestion => ({
      type: "operator",
      value: `operator:${filter.name}:${operator}`,
      label: operator,
      description: OPERATOR_DESCRIPTIONS[operator],
      insert: operator,
      key: filter.name,
    }))

    if (completion.type === "operator") return operatorSuggestions
    if (completion.type !== "value") return []

    const parts = readFilterWordAt(context)
    const values = filter.type === "boolean" && filter.options.length === 0 ? booleanOptions : filter.options

    // A later item of a list is inserted on its own, without the operator
    const inList = !!parts && completion.start > parts.restStart
    const operator = inList ? "" : (parts?.operator ?? "")

    // Nothing typed yet: offer the comparisons next to the listed values
    const leading = !operator && !inList && !parts?.value ? operatorSuggestions : []

    // Values already in the list drop out
    const picked = new Set<string>()
    if (filter.multiple && parts) {
      for (const item of splitList(parts.value)) {
        const itemStart = parts.valueStart + item.start
        if (itemStart === completion.start || (itemStart === parts.valueStart && completion.start === parts.restStart))
          continue
        picked.add(unquote(item.text).toLowerCase())
      }
    }

    const index = values === booleanOptions ? booleanIndex : getValueIndex(filter)
    const valueSuggestions: Suggestion[] = []

    // A plain loop: a filter can list hundreds of values, and this runs on every keystroke
    for (let i = 0; i < values.length; i++) {
      const option = values[i]
      const lowerValue = index.lowerValues[i]
      const lowerLabel = index.lowerLabels[i]

      // Fully typed or just picked: the list is waiting for a comma, not this value again
      if (picked.has(lowerValue) || (filter.multiple && lowerValue === query)) continue
      if (query && !lowerValue.includes(query) && !lowerLabel?.includes(query)) continue

      const suggestion = operator
        ? createValueSuggestion(filter, option, operator)
        : getValueSuggestions(filter, values)[i]
      const match = getMatch(lowerLabel ?? lowerValue, query)
      valueSuggestions.push(match ? { ...suggestion, match } : suggestion)
    }

    return [...leading, ...valueSuggestions]
  }

  function applySuggestion({ value, caret, item }: CaretContext & { item: Suggestion }): CaretContext {
    const completion = getCompletion({ value, caret })
    const before = value.slice(0, completion.start)
    const after = value.slice(completion.end)

    // Keys and operators wait for a value; finished terms get a space so the next one can start
    const finished = item.type === "value" || item.type === "logical"
    // In a list, leave the caret ready for a comma
    const filter = completion.key ? filterByName.get(completion.key.toLowerCase()) : undefined
    const continuesList = after[0] === "," || (item.type === "value" && !!filter?.multiple)
    // Before `)`, the group may go on: no space, and the caret stays inside
    const closesGroup = parentheses && after[0] === ")"
    const spacer = finished && !continuesList && !closesGroup && !isSpace(after[0]) ? " " : ""
    const insert = item.insert + spacer
    const skipSpace = finished && !continuesList && isSpace(after[0]) ? 1 : 0
    const nextCaret = before.length + insert.length + skipSpace

    return { value: before + insert + after, caret: Math.min(nextCaret, before.length + insert.length + after.length) }
  }

  /* -----------------------------------------------------------------------------
   * Validate and parse
   * -----------------------------------------------------------------------------*/

  function validate(value: string): QueryError[] {
    if (lastErrors?.value === value) return lastErrors.errors

    const { words, parts: allParts, unmatched, unclosed } = read(value)
    const errors: QueryError[] = []

    for (let i = 0; i < words.length; i++) {
      const word = words[i]
      const parts = allParts[i]
      if (!parts) continue

      if (!parts.filter) {
        errors.push({
          code: "unknown-key",
          key: parts.key,
          suggestion: findClosestKey(parts.key),
          start: parts.keyStart,
          end: parts.restStart,
        })
        continue
      }

      const key = parts.filter.name

      if (!parts.value) {
        errors.push({ code: "missing-value", key, start: parts.keyStart, end: word.end })
        continue
      }

      if (!isValidWord(parts)) {
        errors.push({
          code: "invalid-value",
          key,
          value: unquote(parts.value),
          expected: getExpectedValues(parts.filter),
          start: parts.valueStart,
          end: word.end,
        })
      }
    }

    if (unmatched.size > 0 || unclosed.length > 0) {
      for (const i of unmatched) errors.push({ code: "unmatched-paren", start: words[i].start, end: words[i].end })
      for (const i of unclosed) errors.push({ code: "unclosed-paren", start: words[i].start, end: words[i].end })
      errors.sort((a, b) => a.start - b.start)
    }

    lastErrors = { value, errors }
    return errors
  }

  function parse(value: string): ParsedQuery {
    if (lastParse?.value === value) return lastParse.result

    const { words, parts } = read(value)
    const result: ParsedQuery = { filters: [], terms: [], groups: [] }
    let index = 0

    // `a OR b`: groups to match any of
    function readAny(depth: number): ParsedGroup[] {
      let groups = readAll(depth)
      while (index < words.length && isOr(words[index])) {
        index++
        groups = groups.concat(readAll(depth))
      }
      return groups
    }

    // `a b (c OR d)`: everything must match, so a bracket's groups each get what's around them
    function readAll(depth: number): ParsedGroup[] {
      let groups: ParsedGroup[] = [{ filters: [], terms: [] }]

      while (index < words.length) {
        const word = words[index]

        if (isParen(word)) {
          if (word.text === ")" && depth > 0) return groups
          index++
          // A `)` that closes nothing is skipped
          if (word.text === ")") continue
          const inner = readAny(depth + 1)
          // Past the closing `)`, if it was typed
          index++
          groups = combineGroups(groups, inner)
          continue
        }

        if (isOr(word)) return groups

        const part = parts[index]
        index++
        if (logicalSet.has(word.text)) continue

        if (!part) {
          const term = unquote(word.text)
          if (!term) continue
          result.terms.push(term)
          for (const group of groups) group.terms.push(term)
          continue
        }

        if (!part.filter || !part.value || !isValidWord(part)) continue

        const { operator, items } = readValues(part.filter, part.value, part.operator)
        const values = items.map(unquote)

        const filter: ParsedFilter = {
          key: part.filter.name,
          operator,
          value: part.filter.multiple ? values.join(",") : unquote(part.value),
          values,
          negated: part.negated,
        }
        result.filters.push(filter)
        for (const group of groups) group.filters.push(filter)
      }

      return groups
    }

    result.groups = readAny(0)

    lastParse = { value, result }
    return result
  }

  /* -----------------------------------------------------------------------------
   * Helpers
   * -----------------------------------------------------------------------------*/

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

  function getValueSuggestions(filter: ResolvedFilter, values: FilterValueOption[]) {
    filter.valueSuggestions ??= values.map((option) => createValueSuggestion(filter, option, ""))
    return filter.valueSuggestions
  }

  function readFilterWordAt({ value, caret }: CaretContext) {
    const query = read(value)
    const index = findWordIndex(query, caret)
    return index === -1 ? null : query.parts[index]
  }

  function getUsedKeys({ value }: CaretContext, completion: Completion) {
    const { words, parts } = read(value)
    const used = new Set<string>()
    const orStarts = words.filter(isOr).map((word) => word.start)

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

  return { tokenize, getCompletion, getSuggestions, applySuggestion, validate, parse }
}

/** Every pairing of the groups on each side: `(a OR b) (c OR d)` is `a c`, `a d`, `b c` or `b d` */
function combineGroups(left: ParsedGroup[], right: ParsedGroup[]): ParsedGroup[] {
  const groups: ParsedGroup[] = []
  for (const a of left) {
    for (const b of right) {
      groups.push({ filters: [...a.filters, ...b.filters], terms: [...a.terms, ...b.terms] })
    }
  }
  return groups
}

const booleanOptions: FilterValueOption[] = [{ value: "true" }, { value: "false" }]

const booleanIndex: ValueIndex = {
  lowerValues: ["true", "false"],
  lowerLabels: [undefined, undefined],
  listed: new Set(["true", "false"]),
}

function getValueIndex(filter: ResolvedFilter): ValueIndex {
  if (filter.index) return filter.index
  const lowerValues = filter.options.map((option) => option.value.toLowerCase())
  filter.index = {
    lowerValues,
    lowerLabels: filter.options.map((option) => option.label?.toLowerCase()),
    listed: new Set(lowerValues),
  }
  return filter.index
}

function matchesKey(filter: ResolvedFilter, query: string) {
  if (!query) return true
  if (filter.lowerName.startsWith(query)) return true
  return filter.lowerAliases.some((alias) => alias.startsWith(query))
}

/** `YYYY-MM-DD` that names a real day. Checked directly: `Date` rolls `2025-02-29` over and maps years below 100 */
function isCalendarDate(value: string) {
  if (!DATE_RE.test(value)) return false
  const [year, month, day] = value.split("-").map(Number)
  if (month < 1 || month > 12 || day < 1) return false
  return day <= getDaysInMonth(year, month)
}

function getDaysInMonth(year: number, month: number) {
  if (month === 2) {
    const leap = (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0
    return leap ? 29 : 28
  }
  return month === 4 || month === 6 || month === 9 || month === 11 ? 30 : 31
}

/** Where the query is in a lowercased label */
function getMatch(lowerLabel: string, query: string) {
  if (!query) return undefined
  const start = lowerLabel.indexOf(query)
  return start === -1 ? undefined : { start, end: start + query.length }
}

/** Splits `a,"b,c",d` on the commas outside quotes, with offsets into the text */
function splitList(text: string) {
  const items: Array<{ text: string; start: number }> = []
  let start = 0
  let quoted = false

  for (let i = 0; i <= text.length; i++) {
    const char = text[i]
    // A trailing backslash escapes nothing: keep it, so the unfinished item is still checked
    if (quoted && char === "\\" && i + 1 < text.length) {
      i++
      continue
    }
    if (char === '"') quoted = !quoted
    if (i === text.length || (char === "," && !quoted)) {
      items.push({ text: text.slice(start, i), start })
      start = i + 1
    }
  }

  return items
}

/** The list item the caret is in, as offsets into the query */
function findListItem(value: string, start: number, end: number, caret: number) {
  for (const item of splitList(value.slice(start, end))) {
    const itemStart = start + item.start
    const itemEnd = itemStart + item.text.length
    if (itemStart <= caret && caret <= itemEnd) return { start: itemStart, end: itemEnd }
  }
  return null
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

function readOperator(rest: string, operatorsByLength: FilterOperator[]): FilterOperator | undefined {
  for (const operator of operatorsByLength) {
    if (rest.startsWith(operator)) return operator
  }
  return undefined
}

function unquote(value: string) {
  if (!value.startsWith('"')) return value
  const closed = value.length > 1 && value.endsWith('"') && !isEscaped(value, value.length - 1)
  return value.slice(1, closed ? -1 : undefined).replace(ESCAPE_RE, "$1")
}

/** Whether the character at `index` follows an odd run of backslashes */
function isEscaped(value: string, index: number) {
  let count = 0
  for (let i = index - 1; i >= 0 && value[i] === "\\"; i--) count++
  return count % 2 === 1
}

/** Quotes spaces, and commas in a list, so the value reads back as one */
function quote(value: string, list: boolean) {
  const needsQuotes = HAS_SPACE_RE.test(value) || value.includes('"') || (list && value.includes(","))
  if (!needsQuotes) return value
  return `"${value.replace(ESCAPABLE_RE, "\\$&")}"`
}
