import * as gridlist from "@zag-js/gridlist"
import {
  mergeProps,
  normalizeProps,
  useMachine,
  type PropTypes,
} from "@zag-js/react"
import { ListVirtualizer } from "@zag-js/virtualizer"
import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react"
import {
  LuArrowUpRight,
  LuCheck,
  LuFileCode,
  LuFileImage,
  LuFileSpreadsheet,
  LuFileText,
  LuShare2,
  LuTrash2,
} from "react-icons/lu"
import styles from "../../styles/machines/gridlist.module.css"
import { Button, Log, Logs, Row, Stack, show } from "./shared"

/* -----------------------------------------------------------------------------
 * Data
 * -----------------------------------------------------------------------------*/

export interface File {
  id: string
  name: string
  meta: string
  kind: "doc" | "image" | "sheet" | "code"
}

export const files: File[] = [
  { id: "report", name: "Q3 report.pdf", meta: "PDF · 2.4 MB", kind: "doc" },
  {
    id: "budget",
    name: "Budget.xlsx",
    meta: "Spreadsheet · 88 KB",
    kind: "sheet",
  },
  { id: "cover", name: "Cover art.png", meta: "Image · 1.1 MB", kind: "image" },
  { id: "readme", name: "README.md", meta: "Markdown · 4 KB", kind: "code" },
]

const fileIcons = {
  doc: LuFileText,
  image: LuFileImage,
  sheet: LuFileSpreadsheet,
  code: LuFileCode,
}

interface Person {
  id: string
  name: string
  email: string
  team: string
  away?: boolean
}

const people: Person[] = [
  { id: "ada", name: "Ada Okafor", email: "ada@acme.co", team: "Design" },
  { id: "mei", name: "Mei Tanaka", email: "mei@acme.co", team: "Design" },
  {
    id: "priya",
    name: "Priya Shah",
    email: "priya@acme.co",
    team: "Engineering",
  },
  {
    id: "jonas",
    name: "Jonas Weber",
    email: "Away until Monday",
    team: "Engineering",
    away: true,
  },
  {
    id: "omar",
    name: "Omar Haddad",
    email: "omar@acme.co",
    team: "Engineering",
  },
  { id: "lena", name: "Lena Novak", email: "lena@acme.co", team: "Sales" },
]

const initials = (name: string) =>
  name
    .split(" ")
    .map((part) => part[0])
    .join("")

interface Message {
  id: string
  from: string
  subject: string
}

const messages: Message[] = [
  { id: "1", from: "Ada Okafor", subject: "Launch checklist" },
  { id: "2", from: "Mei Tanaka", subject: "New icon set" },
  { id: "3", from: "Priya Shah", subject: "Release notes draft" },
  { id: "4", from: "Omar Haddad", subject: "Standup moved to 10:30" },
]

interface Album {
  id: string
  title: string
  count: number
  cover: string
}

const albums: Album[] = [
  {
    id: "coast",
    title: "Coast",
    count: 48,
    cover: "linear-gradient(135deg, #7dd3fc, #0369a1)",
  },
  {
    id: "forest",
    title: "Forest",
    count: 32,
    cover: "linear-gradient(135deg, #86efac, #166534)",
  },
  {
    id: "desert",
    title: "Desert",
    count: 27,
    cover: "linear-gradient(135deg, #fdba74, #b45309)",
  },
  {
    id: "city",
    title: "City",
    count: 64,
    cover: "linear-gradient(135deg, #c4b5fd, #4c1d95)",
  },
  {
    id: "snow",
    title: "Snow",
    count: 19,
    cover: "linear-gradient(135deg, #e2e8f0, #64748b)",
  },
  {
    id: "dusk",
    title: "Dusk",
    count: 41,
    cover: "linear-gradient(135deg, #f9a8d4, #9d174d)",
  },
]

interface Page {
  id: string
  title: string
  description: string
  href: string
}

const pages: Page[] = [
  {
    id: "install",
    title: "Installation",
    description: "Add Zag to a project",
    href: "/overview/installation",
  },
  {
    id: "styling",
    title: "Styling",
    description: "Style parts with data attributes",
    href: "/guides/styling",
  },
  {
    id: "composition",
    title: "Composition",
    description: "Combine machines",
    href: "/guides/composition",
  },
]

/* -----------------------------------------------------------------------------
 * Pieces
 * -----------------------------------------------------------------------------*/

function Hint(props: { children: React.ReactNode }) {
  return <p className={styles.Hint}>{props.children}</p>
}

function Checkbox(props: { api: gridlist.Api; item: any }) {
  const { api, item } = props
  if (!api.hasCheckbox) return null
  return (
    <button className={styles.Checkbox} {...api.getItemCheckboxProps({ item })}>
      <LuCheck {...api.getItemIndicatorProps({ item })} />
    </button>
  )
}

export function FileRow(props: {
  api: gridlist.Api
  item: File
  onShare?: VoidFunction
  onDelete?: VoidFunction
}) {
  const { api, item } = props
  const Icon = fileIcons[item.kind]
  return (
    <div className={styles.Item} {...api.getItemProps({ item })}>
      <div className={styles.Cell} {...api.getCellProps()}>
        <Checkbox api={api} item={item} />
        <span className={styles.Icon}>
          <Icon />
        </span>
        <span className={styles.Body}>
          <span className={styles.ItemText} {...api.getItemTextProps({ item })}>
            {item.name}
          </span>
          <span className={styles.Description}>{item.meta}</span>
        </span>
        {props.onShare && props.onDelete && (
          <span className={styles.Actions}>
            <button
              type="button"
              className={styles.Action}
              aria-label={`Share ${item.name}`}
              onClick={props.onShare}
            >
              <LuShare2 />
            </button>
            <button
              type="button"
              className={styles.Action}
              aria-label={`Delete ${item.name}`}
              onClick={props.onDelete}
            >
              <LuTrash2 />
            </button>
          </span>
        )}
      </div>
    </div>
  )
}

function PersonRow(props: { api: gridlist.Api; item: Person }) {
  const { api, item } = props
  return (
    <div className={styles.Item} {...api.getItemProps({ item })}>
      <div className={styles.Cell} {...api.getCellProps()}>
        <Checkbox api={api} item={item} />
        <span className={styles.Avatar}>{initials(item.name)}</span>
        <span className={styles.Body}>
          <span className={styles.ItemText} {...api.getItemTextProps({ item })}>
            {item.name}
          </span>
          <span className={styles.Description}>{item.email}</span>
        </span>
      </div>
    </div>
  )
}

const peopleCollection = gridlist.collection({
  items: people,
  itemToValue: (item) => item.id,
  itemToString: (item) => item.name,
  isItemDisabled: (item) => !!item.away,
})

/* -----------------------------------------------------------------------------
 * Demos
 * -----------------------------------------------------------------------------*/

export function GridListActions() {
  const [items, setItems] = useState(files)
  const [log, setLog] = useState<string | null>(null)

  const collection = useMemo(
    () =>
      gridlist.collection({
        items,
        itemToValue: (item) => item.id,
        itemToString: (item) => item.name,
      }),
    [items],
  )

  const service = useMachine(gridlist.machine as gridlist.Machine<File>, {
    id: useId(),
    collection,
    selectionMode: "none",
    onAction: (details) => setLog(`Open ${details.item.name}`),
  })
  const api = gridlist.connect(service, normalizeProps)

  return (
    <Stack>
      <div className={styles.Root} {...api.getRootProps()}>
        <label className={styles.Label} {...api.getLabelProps()}>
          Files
        </label>
        <div
          className={`${styles.Content} ${styles.FixedContent}`}
          {...api.getContentProps()}
        >
          {items.map((item) => (
            <FileRow
              key={item.id}
              api={api}
              item={item}
              onShare={() => setLog(`Share ${item.name}`)}
              onDelete={() => {
                setItems((prev) => prev.filter((file) => file.id !== item.id))
                setLog(`Delete ${item.name}`)
              }}
            />
          ))}
          <div className={styles.Empty} {...api.getEmptyProps()}>
            No files
          </div>
        </div>
      </div>
      <Hint>
        Press Arrow Right to reach a row's buttons. Enter opens the file.
      </Hint>
      <Row>
        <Button
          disabled={items.length === files.length}
          onClick={() => setItems(files)}
        >
          Restore files
        </Button>
      </Row>
      <Log label="last action" value={show(log)} />
    </Stack>
  )
}

export function GridListMultipleSelection() {
  const [value, setValue] = useState<string[]>(["ada"])

  const service = useMachine(gridlist.machine as gridlist.Machine<Person>, {
    id: useId(),
    collection: peopleCollection,
    selectionMode: "multiple",
    value,
    onValueChange: (details) => setValue(details.value),
  })
  const api = gridlist.connect(service, normalizeProps)

  return (
    <Stack>
      <div className={styles.Root} {...api.getRootProps()}>
        <label className={styles.Label} {...api.getLabelProps()}>
          Recipients
        </label>
        <div className={styles.Content} {...api.getContentProps()}>
          {people.map((item) => (
            <PersonRow key={item.id} api={api} item={item} />
          ))}
        </div>
      </div>
      <Hint>
        Shift-click a row to select a range, or press Ctrl+A (Cmd+A on Mac).
      </Hint>
      <Row>
        <Button onClick={() => setValue([])}>Clear</Button>
      </Row>
      <Log label="value" value={show(value)} />
    </Stack>
  )
}

export function GridListExtendedSelection() {
  const [mode, setMode] = useState<"multiple" | "extended">("multiple")
  const [log, setLog] = useState<string | null>(null)

  const collection = useMemo(
    () =>
      gridlist.collection({
        items: messages,
        itemToValue: (item) => item.id,
        itemToString: (item) => item.subject,
      }),
    [],
  )

  const service = useMachine(gridlist.machine as gridlist.Machine<Message>, {
    id: useId(),
    collection,
    selectionMode: mode,
    onAction: (details) => setLog(`Open "${details.item.subject}"`),
  })
  const api = gridlist.connect(service, normalizeProps)

  return (
    <Stack>
      <Row>
        <Button
          aria-pressed={mode === "multiple"}
          onClick={() => setMode("multiple")}
        >
          multiple
        </Button>
        <Button
          aria-pressed={mode === "extended"}
          onClick={() => setMode("extended")}
        >
          extended
        </Button>
      </Row>
      <div className={styles.Root} {...api.getRootProps()}>
        <label className={styles.Label} {...api.getLabelProps()}>
          Inbox
        </label>
        <div className={styles.Content} {...api.getContentProps()}>
          {messages.map((item) => (
            <div
              key={item.id}
              className={styles.Item}
              {...api.getItemProps({ item })}
            >
              <div className={styles.Cell} {...api.getCellProps()}>
                <Checkbox api={api} item={item} />
                <span className={styles.Avatar}>{initials(item.from)}</span>
                <span className={styles.Body}>
                  <span
                    className={styles.ItemText}
                    {...api.getItemTextProps({ item })}
                  >
                    {item.subject}
                  </span>
                  <span className={styles.Description}>{item.from}</span>
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
      <Logs>
        <Log label="value" value={show(api.value)} />
        <Log label="last action" value={show(log)} />
      </Logs>
    </Stack>
  )
}

export function GridListGridLayout() {
  const collection = useMemo(
    () =>
      gridlist.gridCollection({
        items: albums,
        columnCount: 3,
        itemToValue: (item) => item.id,
        itemToString: (item) => item.title,
      }),
    [],
  )

  const service = useMachine(gridlist.machine as gridlist.Machine<Album>, {
    id: useId(),
    collection,
    selectionMode: "single",
  })
  const api = gridlist.connect(service, normalizeProps)

  return (
    <Stack>
      <div className={styles.Root} {...api.getRootProps()}>
        <label className={styles.Label} {...api.getLabelProps()}>
          Albums
        </label>
        <div className={styles.Content} {...api.getContentProps()}>
          {albums.map((item) => (
            <div
              key={item.id}
              className={styles.Item}
              {...api.getItemProps({ item })}
            >
              <div className={styles.Cell} {...api.getCellProps()}>
                <span
                  className={styles.Cover}
                  style={{ "--cover": item.cover } as React.CSSProperties}
                />
                <span className={styles.Body}>
                  <span
                    className={styles.ItemText}
                    {...api.getItemTextProps({ item })}
                  >
                    {item.title}
                  </span>
                  <span className={styles.Description}>
                    {item.count} photos
                  </span>
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
      <Log label="value" value={show(api.value)} />
    </Stack>
  )
}

export function GridListLinks() {
  const [log, setLog] = useState<string | null>(null)

  const collection = useMemo(
    () =>
      gridlist.collection({
        items: pages,
        itemToValue: (item) => item.id,
        itemToString: (item) => item.title,
      }),
    [],
  )

  const service = useMachine(gridlist.machine as gridlist.Machine<Page>, {
    id: useId(),
    collection,
    selectionMode: "none",
    onNavigate(details) {
      // Route client-side instead
      details.preventDefault()
      setLog(details.href)
    },
  })
  const api = gridlist.connect(service, normalizeProps)

  return (
    <Stack>
      <div className={styles.Root} {...api.getRootProps()}>
        <label className={styles.Label} {...api.getLabelProps()}>
          Guides
        </label>
        <div className={styles.Content} {...api.getContentProps()}>
          {pages.map((item) => (
            <a
              key={item.id}
              className={styles.Item}
              {...api.getItemProps({ item, href: item.href })}
            >
              <div className={styles.Cell} {...api.getCellProps()}>
                <span className={styles.Body}>
                  <span
                    className={styles.ItemText}
                    {...api.getItemTextProps({ item })}
                  >
                    {item.title}
                  </span>
                  <span className={styles.Description}>{item.description}</span>
                </span>
                <span className={styles.Icon}>
                  <LuArrowUpRight />
                </span>
              </div>
            </a>
          ))}
        </div>
      </div>
      <Log label="navigate" value={show(log)} />
    </Stack>
  )
}

export function GridListGroups() {
  const collection = useMemo(
    () =>
      gridlist.collection({
        items: people,
        itemToValue: (item) => item.id,
        itemToString: (item) => item.name,
        isItemDisabled: (item) => !!item.away,
        groupBy: (item) => item.team,
      }),
    [],
  )

  const service = useMachine(gridlist.machine as gridlist.Machine<Person>, {
    id: useId(),
    collection,
    selectionMode: "single",
  })
  const api = gridlist.connect(service, normalizeProps)

  return (
    <Stack>
      <div className={styles.Root} {...api.getRootProps()}>
        <label className={styles.Label} {...api.getLabelProps()}>
          People
        </label>
        <div className={styles.Content} {...api.getContentProps()}>
          {collection.group().map(([team, items]) => (
            <div
              key={team}
              className={styles.ItemGroup}
              {...api.getItemGroupProps({ id: team })}
            >
              <div
                className={styles.ItemGroupLabel}
                {...api.getItemGroupLabelProps({ htmlFor: team })}
              >
                {team}
              </div>
              {items.map((item) => (
                <PersonRow key={item.id} api={api} item={item} />
              ))}
            </div>
          ))}
        </div>
      </div>
      <Log label="value" value={show(api.value)} />
    </Stack>
  )
}

export function GridListEmpty() {
  const [query, setQuery] = useState("")

  const items = useMemo(
    () =>
      files.filter((file) =>
        file.name.toLowerCase().includes(query.trim().toLowerCase()),
      ),
    [query],
  )
  const collection = useMemo(
    () =>
      gridlist.collection({
        items,
        itemToValue: (item) => item.id,
        itemToString: (item) => item.name,
      }),
    [items],
  )

  const service = useMachine(gridlist.machine as gridlist.Machine<File>, {
    id: useId(),
    collection,
    selectionMode: "none",
  })
  const api = gridlist.connect(service, normalizeProps)

  return (
    <div className={styles.Root} {...api.getRootProps()}>
      <label className={styles.Label} {...api.getLabelProps()}>
        Files
      </label>
      <input
        className={styles.Input}
        placeholder="Filter files"
        aria-label="Filter files"
        value={query}
        onChange={(event) => setQuery(event.currentTarget.value)}
      />
      <div
        className={`${styles.Content} ${styles.FixedContent}`}
        {...api.getContentProps()}
      >
        {items.map((item) => (
          <FileRow key={item.id} api={api} item={item} />
        ))}
        <div className={styles.Empty} {...api.getEmptyProps()}>
          No files match "{query}"
        </div>
      </div>
    </div>
  )
}

const logRows = Array.from({ length: 5000 }, (_, index) => {
  const date = new Date(Date.UTC(2014, 0, 1 + index)).toISOString().slice(0, 10)
  return { id: date, name: `${date}.log` }
})

type LogRow = (typeof logRows)[number]

const logCollection = gridlist.collection({
  items: logRows,
  itemToValue: (item) => item.id,
  itemToString: (item) => item.name,
})

function useListVirtualizer(count: number) {
  const id = useId()
  const [virtualizer] = useState(
    () =>
      new ListVirtualizer<PropTypes>({
        id,
        normalizeProps,
        count,
        itemSize: 44,
        overscan: 6,
        observeScrollElementSize: true,
        // Rows carry their own grid semantics
        aria: false,
      }),
  )
  useSyncExternalStore(
    virtualizer.subscribe,
    virtualizer.getSnapshot,
    virtualizer.getSnapshot,
  )
  const ref = useCallback(
    (element: HTMLElement | null) => {
      if (element) virtualizer.init(element)
    },
    [virtualizer],
  )
  useEffect(() => () => virtualizer.destroy(), [virtualizer])
  return { virtualizer, ref }
}

export function GridListVirtualized() {
  const { virtualizer, ref } = useListVirtualizer(logRows.length)

  const service = useMachine(gridlist.machine as gridlist.Machine<LogRow>, {
    id: useId(),
    collection: logCollection,
    selectionMode: "multiple",
    scrollToIndexFn(details) {
      virtualizer.scrollToIndex(details.index, {
        align: details.immediate ? "center" : "auto",
      })
    },
  })
  const api = gridlist.connect(service, normalizeProps)

  return (
    <Stack>
      <div className={styles.Root} {...api.getRootProps()}>
        <label className={styles.Label} {...api.getLabelProps()}>
          Logs ({logRows.length.toLocaleString("en-US")})
        </label>
        <div
          ref={ref}
          className={`${styles.Content} ${styles.VirtualList}`}
          {...mergeProps(virtualizer.getRootProps(), api.getContentProps())}
        >
          <div {...virtualizer.getContentProps()}>
            {virtualizer.getVirtualItems().map((virtualItem) => {
              const item = logRows[virtualItem.index]
              return (
                <div
                  key={item.id}
                  className={styles.Item}
                  {...mergeProps(
                    virtualizer.getItemProps(virtualItem),
                    api.getItemProps({ item }),
                  )}
                >
                  <div className={styles.Cell} {...api.getCellProps()}>
                    <Checkbox api={api} item={item} />
                    <span className={styles.Icon}>
                      <LuFileText />
                    </span>
                    <span
                      className={styles.ItemText}
                      {...api.getItemTextProps({ item })}
                    >
                      {item.name}
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
      <Hint>
        Press End, or type "2027", to reach rows that aren't rendered yet.
      </Hint>
      <Log label="selected" value={api.value.length} />
    </Stack>
  )
}

export function GridListSelectionFollowsFocus() {
  const service = useMachine(gridlist.machine as gridlist.Machine<Person>, {
    id: useId(),
    collection: peopleCollection,
    selectionMode: "extended",
    defaultValue: ["ada"],
  })
  const api = gridlist.connect(service, normalizeProps)
  const person =
    api.value.length === 1
      ? people.find((item) => item.id === api.value[0])
      : undefined

  return (
    <div className={styles.Split}>
      <div className={styles.Root} {...api.getRootProps()}>
        <label className={styles.Label} {...api.getLabelProps()}>
          Contacts
        </label>
        <div className={styles.Content} {...api.getContentProps()}>
          {people.map((item) => (
            <PersonRow key={item.id} api={api} item={item} />
          ))}
        </div>
      </div>
      <section className={styles.Detail} aria-live="polite">
        {person ? (
          <>
            <span className={styles.Avatar} data-size="lg">
              {initials(person.name)}
            </span>
            <strong>{person.name}</strong>
            <span className={styles.Description}>{person.team}</span>
            <span className={styles.Description}>{person.email}</span>
          </>
        ) : (
          <>
            <span className={styles.Avatar} data-size="lg" data-empty="" />
            <span className={styles.DetailEmpty}>
              {api.value.length > 1
                ? `${api.value.length} contacts selected`
                : "Select a contact to see their details"}
            </span>
          </>
        )}
      </section>
    </div>
  )
}

interface Grocery {
  id: string
  name: string
  quantity: number
}

const groceries: Grocery[] = [
  { id: "apples", name: "Apples", quantity: 6 },
  { id: "bread", name: "Bread", quantity: 1 },
  { id: "eggs", name: "Eggs", quantity: 12 },
  { id: "milk", name: "Milk", quantity: 2 },
]

const groceryCollection = gridlist.collection({
  items: groceries,
  itemToValue: (item) => item.id,
  itemToString: (item) => item.name,
})

export function GridListFields() {
  const [quantities, setQuantities] = useState(() =>
    Object.fromEntries(groceries.map((item) => [item.id, item.quantity])),
  )

  const service = useMachine(gridlist.machine as gridlist.Machine<Grocery>, {
    id: useId(),
    collection: groceryCollection,
    selectionMode: "none",
  })
  const api = gridlist.connect(service, normalizeProps)

  return (
    <Stack>
      <div className={styles.Root} {...api.getRootProps()}>
        <label className={styles.Label} {...api.getLabelProps()}>
          Groceries
        </label>
        <div className={styles.Content} {...api.getContentProps()}>
          {groceries.map((item) => (
            <div
              key={item.id}
              className={styles.Item}
              {...api.getItemProps({ item })}
            >
              <div className={styles.Cell} {...api.getCellProps()}>
                <span
                  className={`${styles.Body} ${styles.ItemText}`}
                  {...api.getItemTextProps({ item })}
                >
                  {item.name}
                </span>
                <input
                  type="number"
                  min={0}
                  className={`${styles.Input} ${styles.Quantity}`}
                  aria-label={`${item.name} quantity`}
                  value={quantities[item.id]}
                  onChange={(event) => {
                    const quantity = event.currentTarget.valueAsNumber || 0
                    setQuantities((prev) => ({ ...prev, [item.id]: quantity }))
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
      <Hint>
        Press Arrow Right to reach a field. Its arrow keys change the number,
        and Shift+Tab returns to the row.
      </Hint>
    </Stack>
  )
}

interface Issue {
  id: string
  title: string
  number: number
}

const issueTitles = [
  "Dialog closes on scroll",
  "Add RTL support to slider",
  "Tooltip flickers on hover",
  "Combobox loses focus on blur",
  "Docs: missing Svelte example",
  "Date picker skips a month",
  "Menu items wrap too early",
  "Tabs indicator lags on resize",
  "Toast stack order reversed",
  "Select ignores disabled items",
]

const allIssues: Issue[] = Array.from({ length: 40 }, (_, index) => ({
  id: `issue-${index}`,
  number: 1200 - index,
  title: issueTitles[index % issueTitles.length],
}))

const PAGE = 10

export function GridListInfiniteLoading() {
  const [count, setCount] = useState(PAGE)
  const [loading, setLoading] = useState(false)
  const items = allIssues.slice(0, count)
  const hasMore = count < allIssues.length

  const collection = useMemo(
    () =>
      gridlist.collection({
        items,
        itemToValue: (item) => item.id,
        itemToString: (item) => item.title,
      }),
    [count],
  )

  const service = useMachine(gridlist.machine as gridlist.Machine<Issue>, {
    id: useId(),
    collection,
    selectionMode: "multiple",
  })
  const api = gridlist.connect(service, normalizeProps)

  const loadMore = () => {
    if (loading || !hasMore) return
    setLoading(true)
    // Stands in for a request
    setTimeout(() => {
      setCount((prev) => prev + PAGE)
      setLoading(false)
    }, 600)
  }

  return (
    <Stack>
      <div className={styles.Root} {...api.getRootProps()}>
        <label className={styles.Label} {...api.getLabelProps()}>
          Issues
        </label>
        <div
          className={`${styles.Content} ${styles.ScrollList}`}
          {...api.getContentProps()}
          onScroll={(event) => {
            const el = event.currentTarget
            if (el.scrollHeight - el.scrollTop - el.clientHeight < 80)
              loadMore()
          }}
        >
          {items.map((item) => (
            <div
              key={item.id}
              className={styles.Item}
              {...api.getItemProps({ item })}
            >
              <div className={styles.Cell} {...api.getCellProps()}>
                <Checkbox api={api} item={item} />
                <span className={styles.Body}>
                  <span
                    className={styles.ItemText}
                    {...api.getItemTextProps({ item })}
                  >
                    {item.title}
                  </span>
                  <span className={styles.Description}>#{item.number}</span>
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
      <Hint>Scroll to the end, or press End, to load the next page.</Hint>
      <Log
        label="loaded"
        value={loading ? "loading…" : `${items.length} of ${allIssues.length}`}
      />
    </Stack>
  )
}
