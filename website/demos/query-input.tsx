import * as query from "@zag-js/query-input"
import { Portal, normalizeProps, useMachine } from "@zag-js/react"
import { useId, useState } from "react"
import {
  LuCircleCheck,
  LuCircleDot,
  LuListFilter,
  LuMessageSquare,
  LuX,
} from "react-icons/lu"
import styles from "../styles/machines/query-input.module.css"

const grammar = query.grammar({
  filters: {
    is: {
      type: "enum",
      description: "Open or closed",
      values: [
        { value: "open", description: "Still to do" },
        { value: "closed", description: "Done or dropped" },
      ],
    },
    author: {
      description: "Who opened it",
      values: [
        { value: "maya", description: "Maya Chen" },
        { value: "leo", description: "Leo Park" },
        { value: "ana", description: "Ana Ruiz" },
        { value: "sam", description: "Sam Okafor" },
      ],
    },
    label: {
      type: "enum",
      repeatable: true,
      description: "Topic",
      values: ["bug", "feature", "docs", "a11y", "perf"],
    },
    comments: { type: "number", description: "Number of comments" },
  },
})

const groupLabels: Record<string, string> = {
  key: "Filters",
  operator: "Compare",
  value: "Values",
  logical: "Join",
}

interface QueryInputProps extends Omit<
  query.Props<query.Suggestion>,
  "id" | "collection"
> {}

export function QueryInput(props: QueryInputProps) {
  const defaultValue = "is:open label:bug"
  const [value, setValue] = useState(defaultValue)
  const [suggestions, setSuggestions] = useState<query.Suggestion[]>([])

  const service = useMachine(query.machine as query.Machine<query.Suggestion>, {
    id: useId(),
    placeholder: "Filter issues",
    defaultValue,
    onValueChange: (details) => setValue(details.value),
    tokenize: grammar.tokenize,
    collection: query.collection({
      items: suggestions,
      groupBy: (item) => item.type,
    }),
    onSuggestionRequest: (context) => {
      setSuggestions(grammar.getSuggestions(context))
    },
    applySuggestion: grammar.applySuggestion,
    ...props,
  })

  const api = query.connect(service, normalizeProps)
  const sqlLabelId = useId()
  const parsed = grammar.parse(value)
  const results = filterIssues(parsed)

  return (
    <div className={styles.App}>
      <div className={styles.Sql}>
        <span id={sqlLabelId} className={styles.SqlLabel}>
          SQL preview:
        </span>
        {/* scrolls sideways, so it takes focus for keyboard users */}
        <code
          className={styles.SqlCode}
          tabIndex={0}
          aria-labelledby={sqlLabelId}
        >
          {toSql(parsed)}
        </code>
      </div>

      <div className={styles.Root} {...api.getRootProps()}>
        <div className={styles.AppHeader}>
          <label className={styles.Label} {...api.getLabelProps()}>
            Issues
          </label>
          <span className={styles.Count} aria-live="polite">
            {results.length} of {issues.length}
          </span>
        </div>
        <div className={styles.Control} {...api.getControlProps()}>
          <LuListFilter className={styles.Icon} aria-hidden />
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
          <input className={styles.Input} {...api.getInputProps()} />
          <div className={styles.End}>
            <button
              className={styles.IconButton}
              {...api.getClearTriggerProps()}
            >
              <LuX />
            </button>
          </div>
        </div>
      </div>

      <ul className={`${styles.Rows} ${styles.FixedRows}`}>
        {results.map((issue) => (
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
            <span className={styles.RowMeta}>
              {issue.author}
              <span aria-label={`${issue.comments} comments`}>
                <LuMessageSquare aria-hidden /> {issue.comments}
              </span>
            </span>
          </li>
        ))}
        {results.length === 0 && (
          <li className={styles.EmptyRow}>No issues match this filter</li>
        )}
      </ul>

      <Portal>
        <div className={styles.Positioner} {...api.getPositionerProps()}>
          <div className={styles.Content} {...api.getContentProps()}>
            <div className={styles.List} {...api.getListProps()}>
              {api.collection.group().map(([type, items]) => (
                <div key={type} {...api.getItemGroupProps({ id: type })}>
                  <div
                    className={styles.ItemGroupLabel}
                    {...api.getItemGroupLabelProps({ htmlFor: type })}
                  >
                    {groupLabels[type]}
                  </div>
                  {items.map((item) => (
                    <div
                      key={item.value}
                      className={styles.Item}
                      {...api.getItemProps({ item })}
                    >
                      <span
                        className={styles.ItemText}
                        data-type={item.type}
                        {...api.getItemTextProps({ item })}
                      >
                        {item.insert}
                      </span>
                      {item.description && (
                        <span
                          className={styles.ItemDescription}
                          {...api.getItemDescriptionProps({ item })}
                        >
                          {item.description}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </Portal>
    </div>
  )
}

interface Issue {
  id: number
  title: string
  state: "open" | "closed"
  author: string
  labels: string[]
  comments: number
}

const issues: Issue[] = [
  {
    id: 412,
    title: "Dropdown closes when scrolling inside it",
    state: "open",
    author: "maya",
    labels: ["bug"],
    comments: 12,
  },
  {
    id: 409,
    title: "Keyboard shortcuts for the date picker",
    state: "open",
    author: "leo",
    labels: ["feature", "a11y"],
    comments: 4,
  },
  {
    id: 405,
    title: "Focus ring missing on the clear button",
    state: "closed",
    author: "ana",
    labels: ["bug", "a11y"],
    comments: 2,
  },
  {
    id: 398,
    title: "Document the toast placement options",
    state: "open",
    author: "maya",
    labels: ["docs"],
    comments: 0,
  },
  {
    id: 391,
    title: "Slider thumb jumps on touch devices",
    state: "open",
    author: "sam",
    labels: ["bug"],
    comments: 7,
  },
  {
    id: 387,
    title: "Tooltip delay ignores reduced motion",
    state: "closed",
    author: "leo",
    labels: ["a11y"],
    comments: 3,
  },
  {
    id: 380,
    title: "Faster first render for long lists",
    state: "open",
    author: "ana",
    labels: ["perf"],
    comments: 9,
  },
  {
    id: 374,
    title: "Typo in the migration guide",
    state: "closed",
    author: "sam",
    labels: ["docs"],
    comments: 1,
  },
]

function filterIssues(parsed: query.ParsedQuery) {
  return issues.filter((issue) => {
    const text = issue.title.toLowerCase()
    const termsMatch = parsed.terms.every((term) =>
      text.includes(term.toLowerCase()),
    )
    const filtersMatch = parsed.filters.every((filter) => {
      const hit = matchesFilter(issue, filter)
      return filter.negated ? !hit : hit
    })
    return termsMatch && filtersMatch
  })
}

function matchesFilter(issue: Issue, filter: query.ParsedFilter) {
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

function compare(
  actual: number,
  operator: query.ParsedFilter["operator"],
  expected: number,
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

// the same query, as the SQL a server might run
function toSql(parsed: query.ParsedQuery) {
  const conditions = [
    ...parsed.filters.map((filter) => {
      const condition = filterToSql(filter)
      return filter.negated ? `NOT (${condition})` : condition
    }),
    ...parsed.terms.map((term) => `title ILIKE ${quote(`%${term}%`)}`),
  ]
  const select = "SELECT * FROM issues"
  if (!conditions.length) return select
  return `${select} WHERE ${conditions.join(" AND ")}`
}

function filterToSql(filter: query.ParsedFilter) {
  switch (filter.key) {
    case "is":
      return `state = ${quote(filter.value)}`
    case "author":
      return `author = ${quote(filter.value)}`
    case "label":
      return `${quote(filter.value)} = ANY(labels)`
    case "comments": {
      return `comments ${filter.operator} ${Number(filter.value) || 0}`
    }
    default:
      return "TRUE"
  }
}

function quote(text: string) {
  return `'${text.replaceAll("'", "''")}'`
}
