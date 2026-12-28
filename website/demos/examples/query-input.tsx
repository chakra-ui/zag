import * as asyncList from "@zag-js/async-list"
import * as menu from "@zag-js/menu"
import * as query from "@zag-js/query-input"
import {
  Portal,
  mergeProps,
  normalizeProps,
  useMachine,
  type PropTypes,
} from "@zag-js/react"
import { useEffect, useId, useRef, useState } from "react"
import {
  LuCheck,
  LuChevronDown,
  LuCircleCheck,
  LuCircleDot,
  LuHistory,
  LuListFilter,
  LuLoaderCircle,
  LuMessageSquare,
  LuSearch,
  LuTag,
  LuTerminal,
  LuUser,
  LuX,
} from "react-icons/lu"
import menuStyles from "../../styles/machines/menu.module.css"
import styles from "../../styles/machines/query-input.module.css"
import { Button, Ghost, Log, Logs, Row, Stack, show } from "./shared"

const SPACE_RE = /\s/
const REGEX_SPECIAL_RE = /[.*+?^${}()|[\]\\]/g
const LABEL_KEY_END_RE = /(^|\s)label:$/
const WORD_RE = /\/(?:\\.|[^/\\])*\/?|\S+/g

/* -----------------------------------------------------------------------------
 * Shared parts
 * -----------------------------------------------------------------------------*/

interface Item {
  type: string
  value: string
  label: string
  insert?: string | undefined
  description?: string | undefined
}

const groupLabels: Record<string, string> = {
  recent: "Recent searches",
  presence: "Match",
  key: "Filters",
  operator: "Compare",
  value: "Values",
  logical: "Join",
}

function Field<T extends Item>(props: {
  api: query.Api<PropTypes, T>
  label: string
  icon?: React.ReactNode
  end?: React.ReactNode
  inputProps?: React.ComponentProps<"input">
  count?: React.ReactNode
}) {
  const { api } = props
  return (
    <>
      <div className={styles.AppHeader}>
        <label className={styles.Label} {...api.getLabelProps()}>
          {props.label}
        </label>
        {props.count}
      </div>
      <div className={styles.Control} {...api.getControlProps()}>
        {props.icon ?? <LuListFilter className={styles.Icon} aria-hidden />}
        <div className={styles.Highlight} {...api.getHighlightProps()}>
          {api.tokens.map((token) => (
            <span
              key={token.start}
              className={styles.Token}
              {...api.getTokenProps({ token })}
            >
              {token.value}
            </span>
          ))}
        </div>
        <input
          className={styles.Input}
          {...mergeProps(api.getInputProps(), props.inputProps ?? {})}
        />
        <div className={styles.End}>
          {props.end}
          <button className={styles.IconButton} {...api.getClearTriggerProps()}>
            <LuX />
          </button>
        </div>
      </div>
    </>
  )
}

function Suggestions<T extends Item>(props: {
  api: query.Api<PropTypes, T>
  status?: React.ReactNode
  empty?: React.ReactNode
  footer?: React.ReactNode
  renderItem?: (item: T) => React.ReactNode
}) {
  const { api } = props
  return (
    <Portal>
      <div className={styles.Positioner} {...api.getPositionerProps()}>
        <div className={styles.Content} {...api.getContentProps()}>
          {props.status && <div className={styles.Status}>{props.status}</div>}
          <div className={styles.Status} {...api.getEmptyProps()}>
            {props.empty}
          </div>
          <div className={styles.List} {...api.getListProps()}>
            {api.collection.group().map(([type, items]) => (
              <div key={type} {...api.getItemGroupProps({ id: type })}>
                <div
                  className={styles.ItemGroupLabel}
                  {...api.getItemGroupLabelProps({ htmlFor: type })}
                >
                  {groupLabels[type] ?? type}
                </div>
                {items.map((item) => (
                  <div
                    key={item.value}
                    className={styles.Item}
                    {...api.getItemProps({ item })}
                  >
                    {props.renderItem ? (
                      props.renderItem(item)
                    ) : (
                      <>
                        <span
                          className={styles.ItemText}
                          {...api.getItemTextProps({ item })}
                        >
                          {item.type === "key" ? item.insert : item.label}
                        </span>
                        {item.description && (
                          <span
                            className={styles.ItemDescription}
                            {...api.getItemDescriptionProps({ item })}
                          >
                            {item.description}
                          </span>
                        )}
                      </>
                    )}
                  </div>
                ))}
              </div>
            ))}
          </div>
          {props.footer}
        </div>
      </div>
    </Portal>
  )
}

const machine = query.machine as query.Machine<query.Suggestion>

const toCollection = <T extends Item>(items: T[]) =>
  query.collection({ items, groupBy: (item) => item.type })

/* -----------------------------------------------------------------------------
 * Data
 * -----------------------------------------------------------------------------*/

interface Issue {
  id: number
  title: string
  state: "open" | "closed"
  author: string
  labels: string[]
  comments: number
  daysAgo: number
}

const issues: Issue[] = [
  {
    id: 412,
    daysAgo: 1,
    title: "Dropdown closes when scrolling inside it",
    state: "open",
    author: "maya",
    labels: ["bug"],
    comments: 12,
  },
  {
    id: 409,
    daysAgo: 3,
    title: "Keyboard shortcuts for the date picker",
    state: "open",
    author: "leo",
    labels: ["feature", "a11y"],
    comments: 4,
  },
  {
    id: 405,
    daysAgo: 12,
    title: "Focus ring missing on the clear button",
    state: "closed",
    author: "ana",
    labels: ["bug", "a11y"],
    comments: 2,
  },
  {
    id: 398,
    daysAgo: 0,
    title: "Document the toast placement options",
    state: "open",
    author: "maya",
    labels: ["docs"],
    comments: 0,
  },
  {
    id: 391,
    daysAgo: 5,
    title: "Slider thumb jumps on touch devices",
    state: "open",
    author: "sam",
    labels: ["bug"],
    comments: 7,
  },
  {
    id: 387,
    daysAgo: 40,
    title: "Tooltip delay ignores reduced motion",
    state: "closed",
    author: "leo",
    labels: ["a11y"],
    comments: 3,
  },
  {
    id: 380,
    daysAgo: 20,
    title: "Faster first render for long lists",
    state: "open",
    author: "ana",
    labels: ["perf"],
    comments: 9,
  },
  {
    id: 374,
    daysAgo: 90,
    title: "Typo in the migration guide",
    state: "closed",
    author: "sam",
    labels: ["docs"],
    comments: 1,
  },
  {
    id: 368,
    daysAgo: 2,
    title: "Popover flickers on first open",
    state: "open",
    author: "noor",
    labels: [],
    comments: 6,
  },
  {
    id: 362,
    daysAgo: 60,
    title: "Steps lose state when the list re-renders",
    state: "open",
    author: "jonas",
    labels: [],
    comments: 15,
  },
]

const people = [
  { login: "maya", name: "Maya Chen" },
  { login: "leo", name: "Leo Park" },
  { login: "ana", name: "Ana Ruiz" },
  { login: "sam", name: "Sam Okafor" },
  { login: "noor", name: "Noor Haddad" },
  { login: "jonas", name: "Jonas Berg" },
  { login: "priya", name: "Priya Nair" },
  { login: "tomas", name: "Tomás Silva" },
]

const issueGrammar = query.grammar({
  filters: {
    is: { type: "enum", values: ["open", "closed"], description: "State" },
    author: {
      description: "Who opened it",
      values: people.slice(0, 4).map((person) => ({
        value: person.login,
        description: person.name,
      })),
    },
    label: {
      type: "enum",
      repeatable: true,
      description: "Topic",
      values: ["bug", "feature", "docs", "a11y", "perf"],
    },
    comments: { type: "number", description: "Number of comments" },
  },
  logicalOperators: ["AND", "OR"],
  parentheses: true,
})

function matchesIssue(issue: Issue, group: query.ParsedGroup) {
  const title = issue.title.toLowerCase()
  const termsMatch = group.terms.every((term) =>
    title.includes(term.toLowerCase()),
  )
  const filtersMatch = group.filters.every((filter) => {
    const hit = matchesIssueFilter(issue, filter)
    return filter.negated ? !hit : hit
  })
  return termsMatch && filtersMatch
}

function matchesIssueFilter(issue: Issue, filter: query.ParsedFilter) {
  const value = filter.value.toLowerCase()
  switch (filter.key) {
    case "is":
      return issue.state === value
    case "author":
      return issue.author === value
    case "label":
      return issue.labels.includes(value)
    case "comments":
      return compare(issue.comments, filter.operator, Number(value))
    default:
      return true
  }
}

function compare<T extends number | string>(
  actual: T,
  operator: query.ParsedFilter["operator"],
  expected: T,
) {
  switch (operator) {
    case ">":
      return actual > expected
    case ">=":
      return actual >= expected
    case "<":
      return actual < expected
    case "<=":
      return actual <= expected
    default:
      return actual === expected
  }
}

function IssueRows(props: {
  issues: Issue[]
  busy?: boolean
  empty?: React.ReactNode
}) {
  return (
    <ul className={styles.Rows} aria-busy={props.busy}>
      {props.issues.map((issue) => (
        <li key={issue.id} className={styles.Row}>
          {issue.state === "open" ? (
            <LuCircleDot
              className={styles.State}
              data-state="open"
              aria-label="Open"
            />
          ) : (
            <LuCircleCheck
              className={styles.State}
              data-state="closed"
              aria-label="Closed"
            />
          )}
          <div className={styles.RowMain}>
            <span className={styles.RowTitle}>{issue.title}</span>
            {issue.labels.map((label) => (
              <span key={label} className={styles.Tag}>
                {label}
              </span>
            ))}
          </div>
          <span className={styles.RowMeta}>{issue.author}</span>
        </li>
      ))}
      {props.issues.length === 0 && (
        <li className={styles.EmptyRow}>
          {props.empty ?? "No issues match this filter"}
        </li>
      )}
    </ul>
  )
}

// Resolves after `ms`, or rejects as soon as the signal aborts
function wait(ms: number, signal: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    const timer = setTimeout(resolve, ms)
    signal.addEventListener("abort", () => {
      clearTimeout(timer)
      reject(new DOMException("Aborted", "AbortError"))
    })
  })
}

const isAbort = (error: unknown) =>
  error instanceof DOMException && error.name === "AbortError"

/* -----------------------------------------------------------------------------
 * Defining a grammar
 * -----------------------------------------------------------------------------*/

const pullGrammar = query.grammar({
  filters: {
    is: { type: "enum", values: ["open", "closed", "merged"] },
    author: { type: "text", values: ["maya", "leo", "ana"] },
    comments: { type: "number" },
    created: { type: "date" },
    draft: { type: "boolean" },
  },
})

export function QueryInputGrammar() {
  const defaultValue =
    "is:open draft:false comments:>3 created:>=2026-01-01 author:maya"
  const [value, setValue] = useState(defaultValue)
  const [suggestions, setSuggestions] = useState<query.Suggestion[]>([])

  const service = useMachine(machine, {
    id: useId(),
    placeholder: "Filter pull requests",
    defaultValue,
    onValueChange: (details) => setValue(details.value),
    tokenize: pullGrammar.tokenize,
    collection: toCollection(suggestions),
    onSuggestionRequest: (context) => {
      setSuggestions(pullGrammar.getSuggestions(context))
    },
    applySuggestion: pullGrammar.applySuggestion,
  })
  const api = query.connect(service, normalizeProps)
  const parsed = pullGrammar.parse(value)

  return (
    <div className={styles.App}>
      <div className={styles.Root} {...api.getRootProps()}>
        <Field api={api} label="Pull requests" />
      </div>
      <table className={`${styles.Table} ${styles.Mono}`}>
        <thead>
          <tr>
            <th>key</th>
            <th>operator</th>
            <th>value</th>
          </tr>
        </thead>
        <tbody>
          {parsed.filters.map((filter, index) => (
            <tr key={index}>
              <td>{filter.key}</td>
              <td>{filter.operator}</td>
              <td>{filter.value}</td>
            </tr>
          ))}
          {parsed.terms.map((term, index) => (
            <tr key={`term-${index}`}>
              <td>text</td>
              {/* oxlint-disable-next-line jsx-a11y/control-has-associated-label */}
              <td />
              <td>{term}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <Suggestions api={api} />
    </div>
  )
}

/* -----------------------------------------------------------------------------
 * Styling tokens
 * -----------------------------------------------------------------------------*/

export function QueryInputTokens() {
  const [suggestions, setSuggestions] = useState<query.Suggestion[]>([])

  const service = useMachine(machine, {
    id: useId(),
    defaultValue: 'is:open -label:docs comments:>5 "focus ring" OR lable:bug',
    tokenize: issueGrammar.tokenize,
    collection: toCollection(suggestions),
    onSuggestionRequest: (context) => {
      setSuggestions(issueGrammar.getSuggestions(context))
    },
    applySuggestion: issueGrammar.applySuggestion,
  })
  const api = query.connect(service, normalizeProps)

  return (
    <div className={styles.App}>
      <div className={styles.Root} {...api.getRootProps()}>
        <Field api={api} label="Issues" />
      </div>
      <ul className={styles.Legend}>
        <li>
          <span className={styles.Token} data-type="key" data-key="is">
            is:
          </span>
          <code>key</code>
        </li>
        <li>
          <span className={styles.Token} data-type="value" data-key="is">
            open
          </span>
          <code>value</code>
        </li>
        <li>
          <span className={styles.Token} data-type="negation" data-key="label">
            -
          </span>
          <code>negation</code>
        </li>
        <li>
          <span
            className={styles.Token}
            data-type="operator"
            data-key="comments"
          >
            &gt;
          </span>
          <code>operator</code>
        </li>
        <li>
          <span className={styles.Token} data-type="phrase">
            &quot;focus ring&quot;
          </span>
          <code>phrase</code>
        </li>
        <li>
          <span className={styles.Token} data-type="logical">
            OR
          </span>
          <code>logical</code>
        </li>
        <li>
          <span className={styles.Token} data-type="text">
            free words
          </span>
          <code>text</code>
        </li>
        <li>
          <span className={styles.Token} data-type="key" data-invalid>
            lable:
          </span>
          <code>data-invalid</code>
        </li>
      </ul>
      <Suggestions api={api} />
    </div>
  )
}

/* -----------------------------------------------------------------------------
 * Validation
 * -----------------------------------------------------------------------------*/

const stateGrammar = query.grammar({
  filters: {
    state: { type: "enum", values: ["open", "closed", "merged"] },
    author: { values: ["maya", "leo", "ana"] },
    label: { type: "enum", values: ["bug", "feature", "docs"] },
    comments: { type: "number" },
  },
})

const orList = new Intl.ListFormat("en-GB", { type: "disjunction" })

function describeError(error: query.QueryError) {
  switch (error.code) {
    case "unknown-key":
      return (
        <>
          Unknown filter <code>{error.key}</code>.
          {error.suggestion && (
            <>
              {" "}
              Did you mean <code>{error.suggestion}</code>?
            </>
          )}
        </>
      )
    case "missing-value":
      return (
        <>
          <code>{error.key}</code> needs a value
        </>
      )
    case "invalid-value":
      if (error.expected) {
        return (
          <>
            <code>{error.key}</code> expects {orList.format(error.expected)}
          </>
        )
      }
      return (
        <>
          <code>{error.value}</code> isn't a valid <code>{error.key}</code>
        </>
      )
  }
}

export function QueryInputValidation() {
  const defaultValue = "state:maybe lable:bug comments:lots"
  const [value, setValue] = useState(defaultValue)
  const [suggestions, setSuggestions] = useState<query.Suggestion[]>([])
  const errorsId = useId()

  const service = useMachine(machine, {
    id: useId(),
    defaultValue,
    onValueChange: (details) => setValue(details.value),
    tokenize: stateGrammar.tokenize,
    collection: toCollection(suggestions),
    onSuggestionRequest: (context) => {
      setSuggestions(stateGrammar.getSuggestions(context))
    },
    applySuggestion: stateGrammar.applySuggestion,
  })
  const api = query.connect(service, normalizeProps)
  const errors = stateGrammar.validate(value)

  return (
    <div className={styles.Root} {...api.getRootProps()}>
      <Field
        api={api}
        label="Pull requests"
        inputProps={{ "aria-describedby": errorsId }}
      />
      <ul id={errorsId} className={styles.Errors}>
        {errors.map((error) => (
          <li key={error.start}>{describeError(error)}</li>
        ))}
      </ul>
      <Suggestions api={api} />
    </div>
  )
}

/* -----------------------------------------------------------------------------
 * Free text and quoted values
 * -----------------------------------------------------------------------------*/

const labelGrammar = query.grammar({
  filters: {
    label: {
      type: "enum",
      repeatable: true,
      values: ["good first issue", "help wanted", "needs review", "bug"],
    },
  },
})

export function QueryInputPhrases() {
  const defaultValue = 'label:"good first issue" "date picker" keyboard'
  const [value, setValue] = useState(defaultValue)
  const [suggestions, setSuggestions] = useState<query.Suggestion[]>([])

  const service = useMachine(machine, {
    id: useId(),
    defaultValue,
    onValueChange: (details) => setValue(details.value),
    tokenize: labelGrammar.tokenize,
    collection: toCollection(suggestions),
    onSuggestionRequest: (context) => {
      setSuggestions(labelGrammar.getSuggestions(context))
    },
    applySuggestion: labelGrammar.applySuggestion,
  })
  const api = query.connect(service, normalizeProps)
  const parsed = labelGrammar.parse(value)

  return (
    <Stack>
      <div className={styles.Root} {...api.getRootProps()}>
        <Field api={api} label="Issues" />
      </div>
      <Logs>
        <Log
          label="filters"
          value={show(parsed.filters.map((filter) => filter.value))}
        />
        <Log label="terms" value={show(parsed.terms)} />
      </Logs>
      <Suggestions api={api} />
    </Stack>
  )
}

/* -----------------------------------------------------------------------------
 * Negation and logical operators
 * -----------------------------------------------------------------------------*/

export function QueryInputLogic() {
  const defaultValue = "is:open (label:bug OR label:perf) -author:sam"
  const [value, setValue] = useState(defaultValue)
  const [suggestions, setSuggestions] = useState<query.Suggestion[]>([])

  const service = useMachine(machine, {
    id: useId(),
    defaultValue,
    onValueChange: (details) => setValue(details.value),
    tokenize: issueGrammar.tokenize,
    collection: toCollection(suggestions),
    onSuggestionRequest: (context) => {
      setSuggestions(issueGrammar.getSuggestions(context))
    },
    applySuggestion: issueGrammar.applySuggestion,
  })
  const api = query.connect(service, normalizeProps)
  const { groups } = issueGrammar.parse(value)
  const results = issues.filter((issue) =>
    groups.some((group) => matchesIssue(issue, group)),
  )

  return (
    <div className={styles.App}>
      <div className={styles.Root} {...api.getRootProps()}>
        <Field
          api={api}
          count={
            <span className={styles.Count}>
              {results.length} of {issues.length}
            </span>
          }
          label="Issues"
        />
      </div>
      <IssueRows issues={results} />
      <Suggestions api={api} />
    </div>
  )
}

/* -----------------------------------------------------------------------------
 * Operators for numbers and dates
 * -----------------------------------------------------------------------------*/

const orders = [
  { id: "1042", customer: "Ana Ruiz", total: 240, placed: "2026-11-28" },
  { id: "1041", customer: "Leo Park", total: 35, placed: "2026-11-27" },
  { id: "1040", customer: "Maya Chen", total: 120, placed: "2026-11-20" },
  { id: "1039", customer: "Sam Okafor", total: 89, placed: "2026-11-12" },
  { id: "1038", customer: "Noor Haddad", total: 410, placed: "2026-10-30" },
  { id: "1037", customer: "Jonas Berg", total: 18, placed: "2026-10-02" },
]

const orderGrammar = query.grammar({
  filters: {
    total: { type: "number", description: "Order total" },
    placed: {
      type: "date",
      operators: [">=", "<"],
      description: "Order date",
    },
  },
})

export function QueryInputOperators() {
  const defaultValue = "total:>=100 placed:>=2026-11-01"
  const [value, setValue] = useState(defaultValue)
  const [suggestions, setSuggestions] = useState<query.Suggestion[]>([])

  const service = useMachine(machine, {
    id: useId(),
    placeholder: "total:>100 placed:>=2026-11-01",
    defaultValue,
    onValueChange: (details) => setValue(details.value),
    tokenize: orderGrammar.tokenize,
    collection: toCollection(suggestions),
    onSuggestionRequest: (context) => {
      setSuggestions(orderGrammar.getSuggestions(context))
    },
    applySuggestion: orderGrammar.applySuggestion,
  })
  const api = query.connect(service, normalizeProps)

  const { filters } = orderGrammar.parse(value)
  const results = orders.filter((order) =>
    filters.every((filter) =>
      filter.key === "total"
        ? compare(order.total, filter.operator, Number(filter.value))
        : compare(order.placed, filter.operator, filter.value),
    ),
  )

  return (
    <div className={styles.App}>
      <div className={styles.Root} {...api.getRootProps()}>
        <Field api={api} label="Orders" />
      </div>
      <table className={styles.Table}>
        <thead>
          <tr>
            <th>Order</th>
            <th>Customer</th>
            <th>Total</th>
            <th>Placed</th>
          </tr>
        </thead>
        <tbody>
          {results.map((order) => (
            <tr key={order.id}>
              <td>#{order.id}</td>
              <td>{order.customer}</td>
              <td>${order.total}</td>
              <td>{order.placed}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <Suggestions api={api} />
    </div>
  )
}

/* -----------------------------------------------------------------------------
 * Several values
 * -----------------------------------------------------------------------------*/

const multiGrammar = query.grammar({
  filters: {
    is: { type: "enum", values: ["open", "closed"], description: "State" },
    label: {
      type: "enum",
      multiple: true,
      description: "Any of these topics",
      values: ["bug", "feature", "docs", "a11y", "perf"],
    },
    author: {
      multiple: true,
      description: "Any of these people",
      values: ["maya", "leo", "ana", "sam"],
    },
  },
})

function matchesAnyValue(issue: Issue, filter: query.ParsedFilter) {
  switch (filter.key) {
    case "is":
      return filter.values.includes(issue.state)
    case "label":
      return filter.values.some((value) => issue.labels.includes(value))
    case "author":
      return filter.values.includes(issue.author)
    default:
      return true
  }
}

export function QueryInputMultipleValues() {
  const defaultValue = "label:bug,a11y author:leo,ana"
  const [value, setValue] = useState(defaultValue)
  const [suggestions, setSuggestions] = useState<query.Suggestion[]>([])

  const service = useMachine(machine, {
    id: useId(),
    defaultValue,
    onValueChange: (details) => setValue(details.value),
    tokenize: multiGrammar.tokenize,
    collection: toCollection(suggestions),
    onSuggestionRequest: (context) => {
      setSuggestions(multiGrammar.getSuggestions(context))
    },
    applySuggestion: multiGrammar.applySuggestion,
  })
  const api = query.connect(service, normalizeProps)

  const { filters } = multiGrammar.parse(value)
  const results = issues.filter((issue) =>
    filters.every((filter) => {
      const hit = matchesAnyValue(issue, filter)
      return filter.negated ? !hit : hit
    }),
  )

  return (
    <div className={styles.App}>
      <div className={styles.Root} {...api.getRootProps()}>
        <Field
          api={api}
          label="Issues"
          count={
            <span className={styles.Count}>
              {results.length} of {issues.length}
            </span>
          }
        />
      </div>
      <Logs>
        {filters.map((filter, index) => (
          <Log key={index} label={filter.key} value={show(filter.values)} />
        ))}
      </Logs>
      <IssueRows issues={results} />
      <Suggestions api={api} />
    </div>
  )
}

/* -----------------------------------------------------------------------------
 * Ranges and relative dates
 * -----------------------------------------------------------------------------*/

const RELATIVE_DATE = /^\d+[dwmy]$/

const rangeGrammar = query.grammar({
  filters: {
    created: {
      type: "date",
      description: "When it was opened",
      values: [
        { value: "today", label: "Today" },
        { value: "7d", label: "Past 7 days" },
        { value: "30d", label: "Past 30 days" },
      ],
      // Accepted on top of `YYYY-MM-DD` dates
      validate: (value) => RELATIVE_DATE.test(value),
    },
    comments: { type: "number", description: "Number of comments" },
  },
})

const DAYS_PER_UNIT: Record<string, number> = { d: 1, w: 7, m: 30, y: 365 }

// How many days back a value like `7d`, `today` or `2026-11-01` reaches
function toDaysAgo(value: string) {
  if (value === "today") return 0
  if (RELATIVE_DATE.test(value)) {
    return Number(value.slice(0, -1)) * DAYS_PER_UNIT[value.slice(-1)]
  }
  return Math.floor((Date.now() - Date.parse(value)) / 86_400_000)
}

function matchesCreated(issue: Issue, filter: query.ParsedFilter) {
  const days = toDaysAgo(filter.value)
  switch (filter.operator) {
    case ">":
      return issue.daysAgo < days
    case ">=":
      return issue.daysAgo <= days
    case "<":
      return issue.daysAgo > days
    case "<=":
      return issue.daysAgo >= days
    default:
      // `created:7d` means within the past 7 days
      return issue.daysAgo <= days
  }
}

function matchesComments(issue: Issue, filter: query.ParsedFilter) {
  if (filter.operator === "..") {
    const [from, to] = filter.values.map(Number)
    return issue.comments >= from && issue.comments <= to
  }
  return compare(issue.comments, filter.operator, Number(filter.value))
}

function formatAge(daysAgo: number) {
  if (daysAgo === 0) return "today"
  if (daysAgo === 1) return "yesterday"
  return `${daysAgo} days ago`
}

export function QueryInputRanges() {
  const defaultValue = "created:30d comments:5..20"
  const [value, setValue] = useState(defaultValue)
  const [suggestions, setSuggestions] = useState<query.Suggestion[]>([])

  const service = useMachine(machine, {
    id: useId(),
    placeholder: "created:>7d comments:10..20",
    defaultValue,
    onValueChange: (details) => setValue(details.value),
    tokenize: rangeGrammar.tokenize,
    collection: toCollection(suggestions),
    onSuggestionRequest: (context) => {
      setSuggestions(rangeGrammar.getSuggestions(context))
    },
    applySuggestion: rangeGrammar.applySuggestion,
  })
  const api = query.connect(service, normalizeProps)

  const { filters } = rangeGrammar.parse(value)
  const results = issues.filter((issue) =>
    filters.every((filter) =>
      filter.key === "created"
        ? matchesCreated(issue, filter)
        : matchesComments(issue, filter),
    ),
  )

  return (
    <div className={styles.App}>
      <div className={styles.Root} {...api.getRootProps()}>
        <Field api={api} label="Issues" />
      </div>
      <table className={styles.Table}>
        <thead>
          <tr>
            <th>Issue</th>
            <th>Comments</th>
            <th>Opened</th>
          </tr>
        </thead>
        <tbody>
          {results.map((issue) => (
            <tr key={issue.id}>
              <td className={styles.Cell}>{issue.title}</td>
              <td>{issue.comments}</td>
              <td>{formatAge(issue.daysAgo)}</td>
            </tr>
          ))}
          {results.length === 0 && (
            <tr>
              <td colSpan={3} className={styles.EmptyCell}>
                No issues match this filter
              </td>
            </tr>
          )}
        </tbody>
      </table>
      <Suggestions api={api} />
    </div>
  )
}

/* -----------------------------------------------------------------------------
 * Async values
 * -----------------------------------------------------------------------------*/

const assigneeGrammar = query.grammar({
  filters: {
    is: { type: "enum", values: ["open", "closed"], description: "State" },
    author: { description: "Who opened it" },
  },
})

// A fake people search that takes 300ms
async function searchPeople(
  text: string,
  options: { signal: AbortSignal; fail: boolean },
) {
  await wait(300, options.signal)
  if (options.fail) throw new Error("Couldn't load people")
  return people.filter(
    (person) =>
      person.login.includes(text.toLowerCase()) ||
      person.name.toLowerCase().includes(text.toLowerCase()),
  )
}

export function QueryInputAsyncValues() {
  const [suggestions, setSuggestions] = useState<query.Suggestion[]>([])
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState("")
  const [offline, setOffline] = useState(false)

  const service = useMachine(machine, {
    id: useId(),
    defaultValue: "is:open author:",
    tokenize: assigneeGrammar.tokenize,
    collection: toCollection(suggestions),
    loading,
    // Keep the popup open to say why there's nothing to pick
    showEmpty: message !== "",
    applySuggestion: assigneeGrammar.applySuggestion,
    onSuggestionRequest(context) {
      const completion = assigneeGrammar.getCompletion(context)
      setMessage("")

      if (completion.type !== "value" || completion.key !== "author") {
        setLoading(false)
        setSuggestions(assigneeGrammar.getSuggestions(context))
        return
      }

      setLoading(true)
      // Narrow what's already shown right away; the search fills in the rest
      const typed = completion.query.toLowerCase()
      setSuggestions((current) =>
        current.filter(
          (item) =>
            item.key === "author" &&
            item.type === "value" &&
            (item.label.includes(typed) ||
              !!item.description?.toLowerCase().includes(typed)),
        ),
      )
      // Stale requests abort, so only the latest one updates the list
      context.signal.addEventListener("abort", () => setLoading(false))

      searchPeople(completion.query, { signal: context.signal, fail: offline })
        .then((matches) => {
          setSuggestions(
            matches.map((person) => ({
              type: "value",
              key: "author",
              value: `value:author:${person.login}`,
              label: person.login,
              description: person.name,
              insert: person.login,
            })),
          )
          if (matches.length === 0) {
            setMessage(`No one matches “${completion.query}”`)
          }
        })
        .catch((error) => {
          if (isAbort(error)) return
          setMessage(error.message)
        })
        .finally(() => {
          if (!context.signal.aborted) setLoading(false)
        })
    },
  })
  const api = query.connect(service, normalizeProps)

  return (
    <Stack>
      <div className={styles.Root} {...api.getRootProps()}>
        <Field
          api={api}
          label="Issues"
          end={
            api.loading && (
              <LuLoaderCircle className={styles.Spinner} aria-hidden />
            )
          }
        />
      </div>
      <Ghost aria-pressed={offline} onClick={() => setOffline(!offline)}>
        Simulate an outage
      </Ghost>
      <Suggestions
        api={api}
        status={api.loading && api.collection.size === 0 && "Searching…"}
        empty={message}
      />
    </Stack>
  )
}

/* -----------------------------------------------------------------------------
 * Results fetched as you type
 * -----------------------------------------------------------------------------*/

// A fake issue search that filters on the server
async function fetchIssues(text: string, signal: AbortSignal) {
  await wait(300, signal)
  const parsed = issueGrammar.parse(text)
  return issues.filter((issue) => matchesIssue(issue, parsed))
}

export function QueryInputAsyncResults() {
  const listService = useMachine(
    asyncList.machine as asyncList.Machine<Issue>,
    {
      initialFilter: "is:open",
      autoReload: true,
      keepPreviousItems: true,
      async load({ signal, filter }) {
        // Debounce: a keystroke within 150ms aborts this wait
        await wait(150, signal!)
        return { items: await fetchIssues(filter ?? "", signal!) }
      },
    },
  )
  const list = asyncList.connect(listService)
  const [suggestions, setSuggestions] = useState<query.Suggestion[]>([])

  const service = useMachine(machine, {
    id: useId(),
    defaultValue: "is:open",
    tokenize: issueGrammar.tokenize,
    collection: toCollection(suggestions),
    onSuggestionRequest: (context) => {
      setSuggestions(issueGrammar.getSuggestions(context))
    },
    applySuggestion: issueGrammar.applySuggestion,
    onValueChange: (details) => list.setFilter(details.value),
  })
  const api = query.connect(service, normalizeProps)

  return (
    <div className={styles.App}>
      <div className={styles.Root} {...api.getRootProps()}>
        <Field
          api={api}
          count={
            <span className={styles.Count} role="status">
              {list.isLoading ? "Loading…" : `${list.items.length} issues`}
            </span>
          }
          label="Issues"
          end={
            list.isLoading && (
              <LuLoaderCircle className={styles.Spinner} aria-hidden />
            )
          }
        />
      </div>
      <IssueRows issues={list.items} busy={list.isLoading} />
      <Suggestions api={api} />
    </div>
  )
}

/* -----------------------------------------------------------------------------
 * Results fetched on submit
 * -----------------------------------------------------------------------------*/

export function QueryInputSubmitSearch() {
  const [results, setResults] = useState<Issue[] | null>(null)
  const [searching, setSearching] = useState(false)
  const controllerRef = useRef<AbortController | null>(null)
  const [suggestions, setSuggestions] = useState<query.Suggestion[]>([])

  async function search(text: string) {
    controllerRef.current?.abort()
    const controller = new AbortController()
    controllerRef.current = controller
    setSearching(true)
    try {
      setResults(await fetchIssues(text, controller.signal))
      setSearching(false)
    } catch (error) {
      if (!isAbort(error)) setSearching(false)
    }
  }

  const service = useMachine(machine, {
    id: useId(),
    placeholder: "Search issues, then press Enter",
    tokenize: issueGrammar.tokenize,
    collection: toCollection(suggestions),
    onSuggestionRequest: (context) => {
      setSuggestions(issueGrammar.getSuggestions(context))
    },
    applySuggestion: issueGrammar.applySuggestion,
    onSubmit: (details) => search(details.value),
  })
  const api = query.connect(service, normalizeProps)

  return (
    <div className={styles.App}>
      <div className={styles.Root} {...api.getRootProps()}>
        <Field
          api={api}
          count={
            <span className={styles.Count} role="status">
              {searching
                ? "Searching…"
                : results && `${results.length} of ${issues.length}`}
            </span>
          }
          label="Issues"
          icon={<LuSearch className={styles.Icon} aria-hidden />}
          end={
            searching && (
              <LuLoaderCircle className={styles.Spinner} aria-hidden />
            )
          }
        />
      </div>
      <IssueRows
        issues={results ?? []}
        busy={searching}
        empty={results ? undefined : "Press Enter to search"}
      />
      <Suggestions api={api} />
    </div>
  )
}

/* -----------------------------------------------------------------------------
 * Recent searches
 * -----------------------------------------------------------------------------*/

const RECENT_KEY = "zag-demo:recent-issue-searches"

function loadRecent(): string[] {
  try {
    return (
      JSON.parse(localStorage.getItem(RECENT_KEY) ?? "null") ?? [
        "is:open label:bug",
        "author:maya",
      ]
    )
  } catch {
    return []
  }
}

interface RecentItem {
  type: "recent"
  value: string
  label: string
  insert: string
}

type RecentOrSuggestion = RecentItem | query.Suggestion

export function QueryInputRecent() {
  const [recent, setRecent] = useState(loadRecent)
  const [searched, setSearched] = useState("")
  const [suggestions, setSuggestions] = useState<RecentOrSuggestion[]>([])

  function run(text: string) {
    const value = text.trim()
    if (!value) return
    setSearched(value)
    const next = [value, ...recent.filter((item) => item !== value)].slice(0, 5)
    setRecent(next)
    localStorage.setItem(RECENT_KEY, JSON.stringify(next))
  }

  const service = useMachine(
    query.machine as query.Machine<RecentOrSuggestion>,
    {
      id: useId(),
      placeholder: "Search issues",
      tokenize: issueGrammar.tokenize,
      collection: toCollection(suggestions),
      onSuggestionRequest(context) {
        const recentItems: RecentItem[] =
          context.value.trim() === ""
            ? recent.map((search) => ({
                type: "recent",
                value: `recent:${search}`,
                label: search,
                insert: search,
              }))
            : []
        setSuggestions([
          ...recentItems,
          ...issueGrammar.getSuggestions(context),
        ])
      },
      applySuggestion(details) {
        const { item } = details
        if (item.type !== "recent") {
          return issueGrammar.applySuggestion({ ...details, item })
        }
        // A trailing space finishes the query, so Enter doesn't pick again
        const value = `${item.insert} `
        return { value, caret: value.length }
      },
      onSuggestionSelect(details) {
        if (details.item.type === "recent") run(details.value)
      },
      onSubmit: (details) => run(details.value),
    },
  )
  const api = query.connect(service, normalizeProps)

  return (
    <Stack>
      <div className={styles.Root} {...api.getRootProps()}>
        <Field
          api={api}
          label="Issues"
          icon={<LuHistory className={styles.Icon} aria-hidden />}
        />
      </div>
      <Row>
        <Log label="searched" value={show(searched)} />
        <Ghost
          disabled={recent.length === 0}
          onClick={() => {
            setRecent([])
            localStorage.setItem(RECENT_KEY, "[]")
          }}
        >
          Clear history
        </Ghost>
      </Row>
      <Suggestions api={api} />
    </Stack>
  )
}

/* -----------------------------------------------------------------------------
 * Search options
 * -----------------------------------------------------------------------------*/

const lines = [
  { file: "button.tsx", line: 4, text: "export function Button(props) {" },
  {
    file: "button.tsx",
    line: 9,
    text: "  const [pressed, setPressed] = useState(false)",
  },
  {
    file: "dialog.tsx",
    line: 12,
    text: "  useEffect(() => trapFocus(contentRef))",
  },
  {
    file: "dialog.tsx",
    line: 21,
    text: "  // focus the button that opened it",
  },
  {
    file: "menu.tsx",
    line: 7,
    text: "  const [open, setOpen] = useState(false)",
  },
  {
    file: "menu.tsx",
    line: 30,
    text: "  return <Button onClick={toggle}>Menu</Button>",
  },
]

const codeGrammar = query.grammar({
  filters: {
    file: {
      description: "File name",
      values: ["button.tsx", "dialog.tsx", "menu.tsx"],
    },
  },
})

function toPattern(terms: string[], options: string[]) {
  const source = terms.join(" ")
  if (!source) return null
  const flags = options.includes("case") ? "g" : "gi"
  try {
    return options.includes("regex")
      ? new RegExp(source, flags)
      : new RegExp(source.replace(REGEX_SPECIAL_RE, "\\$&"), flags)
  } catch {
    return undefined
  }
}

function Marked(props: { text: string; pattern: RegExp | null | undefined }) {
  const { text, pattern } = props
  if (!pattern) return <>{text}</>
  const parts: React.ReactNode[] = []
  let last = 0
  for (const match of text.matchAll(pattern)) {
    if (!match[0]) break
    parts.push(text.slice(last, match.index))
    parts.push(<mark key={match.index}>{match[0]}</mark>)
    last = match.index + match[0].length
  }
  parts.push(text.slice(last))
  return <>{parts}</>
}

export function QueryInputSearchOptions() {
  const defaultValue = "use(State|Effect)"
  const [value, setValue] = useState(defaultValue)
  const [options, setOptions] = useState(["regex"])
  const toggle = (option: string) =>
    setOptions((prev) =>
      prev.includes(option)
        ? prev.filter((item) => item !== option)
        : [...prev, option],
    )
  const [suggestions, setSuggestions] = useState<query.Suggestion[]>([])

  const parsed = codeGrammar.parse(value)
  const pattern = toPattern(parsed.terms, options)
  const files = parsed.filters.map((filter) => filter.value)
  const results = lines.filter(
    (line) =>
      (files.length === 0 || files.includes(line.file)) &&
      (pattern === null || (pattern && line.text.search(pattern) !== -1)),
  )

  const service = useMachine(machine, {
    id: useId(),
    placeholder: "Find in files",
    defaultValue,
    onValueChange: (details) => setValue(details.value),
    invalid: pattern === undefined,
    tokenize: codeGrammar.tokenize,
    collection: toCollection(suggestions),
    onSuggestionRequest: (context) => {
      setSuggestions(codeGrammar.getSuggestions(context))
    },
    applySuggestion: codeGrammar.applySuggestion,
  })
  const api = query.connect(service, normalizeProps)

  return (
    <div className={styles.App}>
      <div className={styles.Root} {...api.getRootProps()}>
        <Field
          api={api}
          label="Search code"
          icon={<LuSearch className={styles.Icon} aria-hidden />}
          end={
            <div
              className={styles.OptionGroup}
              role="group"
              aria-label="Search options"
            >
              <button
                type="button"
                className={styles.IconButton}
                aria-label="Match case"
                aria-pressed={options.includes("case")}
                onClick={() => toggle("case")}
              >
                Aa
              </button>
              <button
                type="button"
                className={styles.IconButton}
                aria-label="Use regular expression"
                aria-pressed={options.includes("regex")}
                onClick={() => toggle("regex")}
              >
                .*
              </button>
            </div>
          }
        />
        {pattern === undefined && (
          <p className={styles.Errors} role="alert">
            Invalid regular expression
          </p>
        )}
      </div>
      <ul className={styles.Rows}>
        {results.map((line) => (
          <li key={`${line.file}:${line.line}`} className={styles.Row}>
            <span className={styles.Mono}>
              {line.file}:{line.line}
            </span>
            <span className={`${styles.RowTitle} ${styles.Mono}`}>
              <Marked text={line.text} pattern={pattern} />
            </span>
            <span />
          </li>
        ))}
        {results.length === 0 && (
          <li className={styles.EmptyRow}>No matches</li>
        )}
      </ul>
      <Suggestions api={api} />
    </div>
  )
}

/* -----------------------------------------------------------------------------
 * Custom tokenizer
 * -----------------------------------------------------------------------------*/

const levels = ["error", "warn", "info"]

function isRegex(text: string) {
  if (text.length < 2 || !text.endsWith("/")) return false
  try {
    new RegExp(text.slice(1, -1))
    return true
  } catch {
    return false
  }
}

// `level:error`, `/pattern/` (spaces allowed inside) and plain words
function tokenizeLogs(value: string): query.Token[] {
  const tokens: query.Token[] = []
  for (const match of value.matchAll(WORD_RE)) {
    const text = match[0]
    const start = match.index
    const end = start + text.length

    if (text.startsWith("level:")) {
      const level = text.slice(6)
      tokens.push({
        type: "key",
        value: "level:",
        start,
        end: start + 6,
        key: "level",
      })
      if (level) {
        tokens.push({
          type: "value",
          value: level,
          start: start + 6,
          end,
          key: "level",
          invalid: !levels.includes(level) || undefined,
        })
      }
    } else if (text.startsWith("/")) {
      tokens.push({
        type: "regex",
        value: text,
        start,
        end,
        invalid: !isRegex(text) || undefined,
      })
    } else {
      tokens.push({ type: "text", value: text, start, end })
    }
  }
  return tokens
}

// The whitespace-separated word around the caret
function getWordAt(value: string, caret: number) {
  let start = caret
  while (start > 0 && !SPACE_RE.test(value[start - 1])) start--
  let end = caret
  while (end < value.length && !SPACE_RE.test(value[end])) end++
  return { start, end, text: value.slice(start, caret) }
}

function getLogSuggestions(value: string, caret: number): Item[] {
  const word = getWordAt(value, caret).text
  if (word.startsWith("level:")) {
    return levels
      .filter((level) => level.startsWith(word.slice(6)))
      .map((level) => ({
        type: "value",
        value: `level:${level}`,
        label: level,
        insert: `level:${level} `,
      }))
  }
  if (word.startsWith("/")) return []
  return [
    {
      type: "key",
      value: "level",
      label: "level:",
      insert: "level:",
      description: "Log level",
    },
    {
      type: "key",
      value: "regex",
      label: "/…/",
      insert: "//",
      description: "Pattern",
    },
  ].filter((item) => item.insert.startsWith(word))
}

const logs = [
  { time: "12:04:11", level: "info", text: "GET /api/orders 200 in 84ms" },
  { time: "12:04:13", level: "warn", text: "Slow query on orders took 1.2s" },
  { time: "12:04:20", level: "error", text: "POST /api/checkout 500 timeout" },
  { time: "12:05:02", level: "info", text: "GET /api/cart 200 in 31ms" },
  {
    time: "12:05:40",
    level: "error",
    text: "Payment provider timeout after 30s",
  },
  { time: "12:06:15", level: "warn", text: "Retrying webhook delivery" },
]

export function QueryInputCustomTokenizer() {
  const defaultValue = "level:error /time ?out/"
  const [value, setValue] = useState(defaultValue)
  const [suggestions, setSuggestions] = useState<Item[]>([])

  const service = useMachine(query.machine as query.Machine<Item>, {
    id: useId(),
    placeholder: "level:error /pattern/",
    defaultValue,
    onValueChange: (details) => setValue(details.value),
    tokenize: tokenizeLogs,
    collection: toCollection(suggestions),
    onSuggestionRequest: (context) => {
      setSuggestions(getLogSuggestions(context.value, context.caret))
    },
    applySuggestion({ value, caret, item }) {
      const word = getWordAt(value, caret)
      const insert = item.insert ?? item.label
      const next = value.slice(0, word.start) + insert + value.slice(word.end)
      // `//` puts the caret between the slashes
      const offset = insert === "//" ? 1 : insert.length
      return { value: next, caret: word.start + offset }
    },
  })
  const api = query.connect(service, normalizeProps)

  const tokens = tokenizeLogs(value)
  const wanted = tokens
    .filter((token) => token.key === "level" && token.type === "value")
    .map((token) => token.value)
  const patterns = tokens
    .filter((token) => token.type === "regex" && !token.invalid)
    .map((token) => new RegExp(token.value.slice(1, -1), "i"))
  const words = tokens
    .filter((token) => token.type === "text")
    .map((token) => token.value.toLowerCase())

  const results = logs.filter(
    (log) =>
      (wanted.length === 0 || wanted.includes(log.level)) &&
      patterns.every((pattern) => pattern.test(log.text)) &&
      words.every((word) => log.text.toLowerCase().includes(word)),
  )

  return (
    <div className={styles.App}>
      <div className={styles.Root} {...api.getRootProps()}>
        <Field
          api={api}
          label="Logs"
          icon={<LuTerminal className={styles.Icon} aria-hidden />}
        />
      </div>
      <ul className={styles.Rows}>
        {results.map((log) => (
          <li key={log.time} className={styles.Row}>
            <span className={styles.Mono}>{log.time}</span>
            <span className={styles.RowTitle}>{log.text}</span>
            <span className={styles.Level} data-level={log.level}>
              {log.level}
            </span>
          </li>
        ))}
        {results.length === 0 && (
          <li className={styles.EmptyRow}>No log lines match</li>
        )}
      </ul>
      <Suggestions api={api} />
    </div>
  )
}

/* -----------------------------------------------------------------------------
 * Rich suggestions
 * -----------------------------------------------------------------------------*/

const labelColors: Record<string, string> = {
  bug: "#e5484d",
  feature: "#3e63dd",
  docs: "#30a46c",
  a11y: "#8e4ec6",
  perf: "#f76b15",
}

const filterIcons: Record<string, React.ReactNode> = {
  is: <LuCircleDot />,
  author: <LuUser />,
  label: <LuTag />,
  comments: <LuMessageSquare />,
}

interface RichSuggestion extends query.Suggestion {
  color?: string | undefined
  person?: { login: string; name: string } | undefined
}

// Wraps the part of the label that matches what was typed
function Highlighted(props: { item: query.Suggestion }) {
  const { label, match } = props.item
  if (!match) return <>{label}</>
  return (
    <>
      {label.slice(0, match.start)}
      <mark>{label.slice(match.start, match.end)}</mark>
      {label.slice(match.end)}
    </>
  )
}

function RichIcon(props: { item: RichSuggestion }) {
  const { item } = props
  if (item.color) {
    return (
      <span className={styles.Swatch} style={{ backgroundColor: item.color }} />
    )
  }
  if (item.person) {
    return (
      <span className={styles.Avatar}>
        {item.person.name
          .split(" ")
          .map((part) => part[0])
          .join("")}
      </span>
    )
  }
  if (item.type === "key" && item.key) {
    return <span className={styles.ItemIcon}>{filterIcons[item.key]}</span>
  }
  return null
}

export function QueryInputRichItems() {
  const [suggestions, setSuggestions] = useState<RichSuggestion[]>([])

  const service = useMachine(query.machine as query.Machine<RichSuggestion>, {
    id: useId(),
    placeholder: "Type to filter, like la or ma",
    tokenize: issueGrammar.tokenize,
    collection: toCollection(suggestions),
    onSuggestionRequest(context) {
      const items = issueGrammar.getSuggestions(context)
      setSuggestions(
        items.map((item) => {
          if (item.type !== "value") return item
          if (item.key === "label") {
            return { ...item, color: labelColors[item.insert] }
          }
          if (item.key === "author") {
            const person = people.find((p) => p.login === item.insert)
            return { ...item, person }
          }
          return item
        }),
      )
    },
    applySuggestion: issueGrammar.applySuggestion,
  })
  const api = query.connect(service, normalizeProps)

  return (
    <div className={styles.Root} {...api.getRootProps()}>
      <Field api={api} label="Issues" />
      <Suggestions
        api={api}
        renderItem={(item) => (
          <>
            <RichIcon item={item} />
            <span
              className={styles.ItemText}
              {...api.getItemTextProps({ item })}
            >
              <Highlighted item={item} />
              {item.type === "key" && ":"}
            </span>
            <span
              className={styles.ItemDescription}
              {...api.getItemDescriptionProps({ item })}
            >
              {item.person?.name ?? item.description}
            </span>
          </>
        )}
      />
    </div>
  )
}

/* -----------------------------------------------------------------------------
 * Has, no and exclude
 * -----------------------------------------------------------------------------*/

const presenceGrammar = query.grammar({
  filters: {
    is: { type: "enum", values: ["open", "closed"], description: "State" },
    label: {
      type: "enum",
      multiple: true,
      description: "Topic",
      values: ["bug", "feature", "docs", "a11y", "perf"],
    },
    has: { type: "enum", values: ["label"], description: "Has any" },
    no: { type: "enum", values: ["label"], description: "Has none" },
  },
})

interface PresenceItem {
  type: "presence"
  value: string
  label: string
  insert: string
}

type PresenceOrSuggestion = PresenceItem | query.Suggestion

const presenceItems: PresenceItem[] = [
  {
    type: "presence",
    value: "presence:has",
    label: "Has label",
    insert: "has:label ",
  },
  {
    type: "presence",
    value: "presence:no",
    label: "No label",
    insert: "no:label ",
  },
  {
    type: "presence",
    value: "presence:exclude",
    label: "Exclude label",
    insert: "-label:",
  },
]

// True right after `label:`, before any value or `-`
function isBareLabel(context: query.CaretContext) {
  const completion = presenceGrammar.getCompletion(context)
  if (completion.type !== "value" || completion.key !== "label") return false
  const before = context.value.slice(0, completion.start)
  return LABEL_KEY_END_RE.test(before) && completion.query === ""
}

function matchesPresence(issue: Issue, filter: query.ParsedFilter) {
  switch (filter.key) {
    case "is":
      return issue.state === filter.value
    case "label":
      return filter.values.some((value) => issue.labels.includes(value))
    case "has":
      return issue.labels.length > 0
    case "no":
      return issue.labels.length === 0
    default:
      return true
  }
}

export function QueryInputPresence() {
  const defaultValue = "is:open label:"
  const [value, setValue] = useState(defaultValue)
  const [suggestions, setSuggestions] = useState<PresenceOrSuggestion[]>([])

  const service = useMachine(
    query.machine as query.Machine<PresenceOrSuggestion>,
    {
      id: useId(),
      defaultValue,
      onValueChange: (details) => setValue(details.value),
      tokenize: presenceGrammar.tokenize,
      collection: toCollection(suggestions),
      onSuggestionRequest(context) {
        const items = presenceGrammar.getSuggestions(context)
        setSuggestions(
          isBareLabel(context) ? [...presenceItems, ...items] : items,
        )
      },
      applySuggestion(details) {
        const { item } = details
        if (item.type !== "presence") {
          return presenceGrammar.applySuggestion({ ...details, item })
        }
        // Replace the whole `label:` with the item's text
        const completion = presenceGrammar.getCompletion(details)
        const start = completion.start - "label:".length
        const value =
          details.value.slice(0, start) +
          item.insert +
          details.value.slice(completion.end)
        return { value, caret: start + item.insert.length }
      },
    },
  )
  const api = query.connect(service, normalizeProps)

  const { filters } = presenceGrammar.parse(value)
  const results = issues.filter((issue) =>
    filters.every((filter) => {
      const hit = matchesPresence(issue, filter)
      return filter.negated ? !hit : hit
    }),
  )

  return (
    <div className={styles.App}>
      <div className={styles.Root} {...api.getRootProps()}>
        <Field
          api={api}
          label="Issues"
          count={
            <span className={styles.Count}>
              {results.length} of {issues.length}
            </span>
          }
        />
      </div>
      <IssueRows issues={results} />
      <Suggestions api={api} />
    </div>
  )
}

/* -----------------------------------------------------------------------------
 * Filter menus
 * -----------------------------------------------------------------------------*/

// Where each `key:` filter sits in the text, from its `-` to the end of its value
function findFilters(text: string, key: string) {
  const ranges: {
    start: number
    end: number
    value: string
    negated: boolean
  }[] = []

  for (const token of issueGrammar.tokenize(text)) {
    if (token.key !== key) continue
    const last = ranges.at(-1)
    // A filter's tokens touch: negation, key, operator, value
    if (last && last.end === token.start) {
      last.end = token.end
      if (token.type === "value") last.value = token.value
    } else {
      ranges.push({
        start: token.start,
        end: token.end,
        value: "",
        negated: token.type === "negation",
      })
    }
  }

  return ranges
}

function removeRange(text: string, start: number, end: number) {
  // Take one space with it, so no gap is left behind
  if (text[end] === " ") end++
  else if (text[start - 1] === " ") start--
  return text.slice(0, start) + text.slice(end)
}

/** Turns `key:value` on or off. `single` keys keep one value, and `-key:value` gives way. */
function toggleFilter(
  text: string,
  key: string,
  value: string,
  single = false,
) {
  const filters = findFilters(text, key)
  const same = filters.filter((filter) => filter.value === value)
  const on = same.some((filter) => !filter.negated)

  const stale = on || !single ? same : filters
  let next = text
  // From the end, so earlier ranges keep their offsets
  for (const filter of stale.reverse()) {
    next = removeRange(next, filter.start, filter.end)
  }
  if (on) return next

  const term = `${key}:${value}`
  return next.trim() ? `${next.trimEnd()} ${term}` : term
}

function Initials(props: { name: string }) {
  return (
    <span className={styles.Avatar}>
      {props.name
        .split(" ")
        .map((part) => part[0])
        .join("")}
    </span>
  )
}

interface FilterMenuOption {
  value: string
  label: string
  icon: React.ReactNode
}

function FilterMenu(props: {
  label: string
  type: "checkbox" | "radio"
  options: FilterMenuOption[]
  checked: string[]
  onCheckedChange: (value: string) => void
}) {
  const { label, type, options, checked } = props
  const [search, setSearch] = useState("")

  const service = useMachine(menu.machine, {
    id: useId(),
    popupType: "dialog",
    autoHighlight: true,
    // Several labels can be picked in one go; one author closes the menu
    closeOnSelect: type === "radio",
    positioning: { placement: "bottom-end" },
    onOpenChange(details) {
      if (!details.open) setSearch("")
    },
  })
  const api = menu.connect(service, normalizeProps)

  const typed = search.toLowerCase()
  const matches = options.filter(
    (option) =>
      option.value.includes(typed) ||
      option.label.toLowerCase().includes(typed),
  )

  // One pick reads best as itself: "Author: maya"
  const summary =
    type === "radio" && checked.length === 1 ? (
      <span className={styles.FilterValue}>{checked[0]}</span>
    ) : checked.length > 0 ? (
      <>
        <span className={styles.Badge} aria-hidden>
          {checked.length}
        </span>
        <span className={styles.VisuallyHidden}>{checked.length} selected</span>
      </>
    ) : null

  return (
    <>
      <button
        className={styles.FilterTrigger}
        data-active={checked.length > 0 || undefined}
        {...api.getTriggerProps()}
      >
        {label}
        {summary}
        <span className={menuStyles.Indicator} {...api.getIndicatorProps()}>
          <LuChevronDown />
        </span>
      </button>
      <Portal>
        <div className={menuStyles.Positioner} {...api.getPositionerProps()}>
          <div
            className={`${menuStyles.Content} ${styles.FilterContent}`}
            {...api.getContentProps()}
          >
            <div className={styles.FilterHeading}>
              Filter by {label.toLowerCase()}
            </div>
            <input
              className={menuStyles.Input}
              placeholder="Search…"
              {...mergeProps(api.getInputProps(), {
                value: search,
                onChange: (event: React.ChangeEvent<HTMLInputElement>) =>
                  setSearch(event.currentTarget.value),
              })}
            />
            <div {...api.getEmptyProps()}>
              {matches.length === 0 && (
                <div className={menuStyles.Empty}>Nothing matches</div>
              )}
            </div>
            <div className={styles.FilterList} {...api.getListProps()}>
              {matches.map((option) => {
                const item = {
                  type,
                  name: label,
                  value: option.value,
                  checked: checked.includes(option.value),
                  onCheckedChange: () => props.onCheckedChange(option.value),
                }
                return (
                  <div
                    key={option.value}
                    className={menuStyles.Item}
                    {...api.getOptionItemProps(item)}
                  >
                    {option.icon}
                    <span {...api.getItemTextProps(item)}>{option.value}</span>
                    {option.label !== option.value && (
                      <span className={styles.MenuItemDescription}>
                        {option.label}
                      </span>
                    )}
                    <span
                      className={styles.MenuCheck}
                      {...api.getItemIndicatorProps(item)}
                    >
                      <LuCheck />
                    </span>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </Portal>
    </>
  )
}

const authorOptions = people.map((person) => ({
  value: person.login,
  label: person.name,
  icon: <Initials name={person.name} />,
}))

const labelOptions = Object.keys(labelColors).map((label) => ({
  value: label,
  label,
  icon: (
    <span
      className={styles.Swatch}
      style={{ backgroundColor: labelColors[label] }}
    />
  ),
}))

export function QueryInputFilterMenus() {
  const [value, setValue] = useState("is:open label:bug")
  const [suggestions, setSuggestions] = useState<query.Suggestion[]>([])

  const service = useMachine(query.machine, {
    id: useId(),
    value,
    onValueChange: (details) => setValue(details.value),
    tokenize: issueGrammar.tokenize,
    collection: toCollection(suggestions),
    onSuggestionRequest: (context) => {
      setSuggestions(issueGrammar.getSuggestions(context))
    },
    applySuggestion: issueGrammar.applySuggestion,
  })
  const api = query.connect(service, normalizeProps)

  const parsed = issueGrammar.parse(value)
  const valuesOf = (key: string) =>
    parsed.filters
      .filter((filter) => filter.key === key && !filter.negated)
      .map((filter) => filter.value)
  const results = issues.filter((issue) =>
    parsed.groups.some((group) => matchesIssue(issue, group)),
  )

  // The tabs count each state under every other filter
  const others = parsed.groups.map((group) => ({
    ...group,
    filters: group.filters.filter((filter) => filter.key !== "is"),
  }))
  const countState = (state: string) =>
    issues.filter(
      (issue) =>
        issue.state === state &&
        others.some((group) => matchesIssue(issue, group)),
    ).length
  const states = valuesOf("is")

  return (
    <div className={styles.App}>
      <div className={styles.Root} {...api.getRootProps()}>
        <Field api={api} label="Issues" />
      </div>
      <div className={styles.Board}>
        <div className={styles.BoardHeader}>
          <div role="group" aria-label="State" className={styles.StateTabs}>
            <button
              type="button"
              className={styles.StateTab}
              aria-pressed={states.includes("open")}
              onClick={() => setValue(toggleFilter(value, "is", "open", true))}
            >
              <LuCircleDot aria-hidden />
              {countState("open")} Open
            </button>
            <button
              type="button"
              className={styles.StateTab}
              aria-pressed={states.includes("closed")}
              onClick={() =>
                setValue(toggleFilter(value, "is", "closed", true))
              }
            >
              <LuCheck aria-hidden />
              {countState("closed")} Closed
            </button>
          </div>
          <div role="group" aria-label="Filters" className={styles.FilterMenus}>
            <FilterMenu
              label="Author"
              type="radio"
              options={authorOptions}
              checked={valuesOf("author")}
              onCheckedChange={(login) =>
                setValue(toggleFilter(value, "author", login, true))
              }
            />
            <FilterMenu
              label="Labels"
              type="checkbox"
              options={labelOptions}
              checked={valuesOf("label")}
              onCheckedChange={(label) =>
                setValue(toggleFilter(value, "label", label))
              }
            />
          </div>
        </div>
        <IssueRows issues={results} />
      </div>
      <Suggestions api={api} />
    </div>
  )
}

/* -----------------------------------------------------------------------------
 * Popup footer and shortcut
 * -----------------------------------------------------------------------------*/

export function QueryInputFooter() {
  const [suggestions, setSuggestions] = useState<query.Suggestion[]>([])

  const service = useMachine(machine, {
    id: useId(),
    placeholder: "Filter issues",
    tokenize: issueGrammar.tokenize,
    collection: toCollection(suggestions),
    onSuggestionRequest: (context) => {
      setSuggestions(issueGrammar.getSuggestions(context))
    },
    applySuggestion: issueGrammar.applySuggestion,
  })
  const api = query.connect(service, normalizeProps)

  // `/` focuses the input, unless you're typing somewhere else
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "/" || event.metaKey || event.ctrlKey) return
      const target = event.target as HTMLElement
      if (target.isContentEditable) return
      if (target.closest("input, textarea, select")) return
      event.preventDefault()
      api.focus()
    }
    document.addEventListener("keydown", onKeyDown)
    return () => document.removeEventListener("keydown", onKeyDown)
  }, [api])

  return (
    <div className={styles.Root} {...api.getRootProps()}>
      <Field
        api={api}
        label="Issues"
        end={!api.focused && <kbd className={styles.Shortcut}>/</kbd>}
      />
      <Suggestions
        api={api}
        footer={
          <div className={styles.Footer}>
            <span>
              <kbd>↑</kbd>
              <kbd>↓</kbd> navigate
            </span>
            <span>
              <kbd>↵</kbd> select
            </span>
            <span>
              <kbd>esc</kbd> close
            </span>
            <a href="#defining-a-grammar">Syntax tips</a>
          </div>
        }
      />
    </div>
  )
}

/* -----------------------------------------------------------------------------
 * Controlled value
 * -----------------------------------------------------------------------------*/

export function QueryInputControlled() {
  const [value, setValue] = useState("is:open author:maya")
  const [reason, setReason] = useState<string>()
  const [suggestions, setSuggestions] = useState<query.Suggestion[]>([])

  const service = useMachine(machine, {
    id: useId(),
    value,
    onValueChange(details) {
      setValue(details.value)
      setReason(details.reason)
    },
    tokenize: issueGrammar.tokenize,
    collection: toCollection(suggestions),
    onSuggestionRequest: (context) => {
      setSuggestions(issueGrammar.getSuggestions(context))
    },
    applySuggestion: issueGrammar.applySuggestion,
  })
  const api = query.connect(service, normalizeProps)

  return (
    <Stack>
      <div className={styles.Root} {...api.getRootProps()}>
        <Field api={api} label="Issues" />
      </div>
      <Row>
        <Ghost onClick={() => setValue("is:open author:maya")}>
          Opened by me
        </Ghost>
        <Ghost onClick={() => setValue("is:open label:bug")}>Open bugs</Ghost>
        <Ghost onClick={() => setValue("")}>Reset</Ghost>
      </Row>
      <Logs>
        <Log label="value" value={show(value)} />
        <Log label="reason" value={show(reason)} />
      </Logs>
      <Suggestions api={api} />
    </Stack>
  )
}

/* -----------------------------------------------------------------------------
 * Submitting and the URL
 * -----------------------------------------------------------------------------*/

export function QueryInputForm() {
  const [url, setUrl] = useState("/issues?q=is%3Aopen")
  const [suggestions, setSuggestions] = useState<query.Suggestion[]>([])

  const service = useMachine(machine, {
    id: useId(),
    name: "q",
    defaultValue: new URLSearchParams(url.split("?")[1]).get("q") ?? "",
    tokenize: issueGrammar.tokenize,
    collection: toCollection(suggestions),
    onSuggestionRequest: (context) => {
      setSuggestions(issueGrammar.getSuggestions(context))
    },
    applySuggestion: issueGrammar.applySuggestion,
  })
  const api = query.connect(service, normalizeProps)

  return (
    <form
      className={styles.App}
      onSubmit={(event) => {
        event.preventDefault()
        const data = new FormData(event.currentTarget)
        setUrl(`/issues?${new URLSearchParams(data as never)}`)
      }}
    >
      <div className={styles.Address}>{url}</div>
      <div className={styles.Root} {...api.getRootProps()}>
        <Field api={api} label="Issues" />
      </div>
      <Row>
        <Button type="submit">Search</Button>
        <Ghost type="reset">Reset</Ghost>
      </Row>
      <Suggestions api={api} />
    </form>
  )
}
