import * as listbox from "@zag-js/listbox"
import * as popover from "@zag-js/popover"
import {
  mergeProps,
  normalizeProps,
  Portal,
  useMachine,
  type PropTypes,
} from "@zag-js/react"
import { ListVirtualizer } from "@zag-js/virtualizer"
import { createFilter } from "@zag-js/utils/search"
import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react"
import { LuCheck, LuChevronLeft, LuChevronRight, LuMinus } from "react-icons/lu"
import styles from "../../styles/machines/listbox.module.css"
import popoverStyles from "../../styles/machines/popover.module.css"
import { Button, Ghost, Log, Logs, Row, Stack, show } from "./shared"

interface Item {
  label: string
  value: string
  disabled?: boolean
}

const frameworks: Item[] = [
  { label: "React", value: "react" },
  { label: "Solid", value: "solid" },
  { label: "Svelte", value: "svelte" },
  { label: "Vue", value: "vue" },
  { label: "Preact", value: "preact" },
]

const defaultCollection = listbox.collection({ items: frameworks })

function useListbox(props: Partial<listbox.Props<any>> = {}) {
  const service = useMachine(listbox.machine, {
    id: useId(),
    collection: defaultCollection,
    ...props,
  })
  return listbox.connect(service, normalizeProps)
}

function Hint(props: { children: React.ReactNode; lines?: number }) {
  const minHeight = props.lines ? `${props.lines}lh` : undefined
  return (
    <p className={styles.Hint} style={{ minHeight }}>
      {props.children}
    </p>
  )
}

function ListItem(props: { api: listbox.Api; item: any }) {
  const { api, item } = props
  return (
    <div className={styles.Item} {...api.getItemProps({ item })}>
      <span className={styles.ItemText} {...api.getItemTextProps({ item })}>
        {api.collection.stringifyItem(item)}
      </span>
      <span
        className={styles.ItemIndicator}
        {...api.getItemIndicatorProps({ item })}
      >
        <LuCheck />
      </span>
    </div>
  )
}

function Listbox(props: {
  api: listbox.Api
  label: string
  children?: React.ReactNode
}) {
  const { api } = props
  return (
    <div className={styles.Root} {...api.getRootProps()}>
      <label className={styles.Label} {...api.getLabelProps()}>
        {props.label}
      </label>
      <div className={styles.Content} {...api.getContentProps()}>
        {props.children ?? (
          <div className={styles.List} {...api.getListProps()}>
            {api.collection.items.map((item) => (
              <ListItem
                key={api.collection.getItemValue(item)}
                api={api}
                item={item}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export function ListboxInitialValue() {
  const api = useListbox({
    selectionMode: "multiple",
    defaultValue: ["react", "vue"],
  })
  return (
    <Stack>
      <Listbox api={api} label="Frameworks" />
      <Log label="value" value={show(api.value)} />
    </Stack>
  )
}

export function ListboxControlled() {
  const [value, setValue] = useState(["react"])
  const api = useListbox({
    selectionMode: "multiple",
    value,
    onValueChange: (details) => setValue(details.value),
  })
  return (
    <Stack>
      <Listbox api={api} label="Frameworks" />
      <Row>
        <Ghost onClick={() => setValue(["svelte", "vue"])}>
          Pick Svelte and Vue
        </Ghost>
        <Ghost onClick={() => setValue([])}>Clear</Ghost>
      </Row>
      <Log label="value" value={show(value)} />
    </Stack>
  )
}

export function ListboxSelectionEvents() {
  const [reason, setReason] = useState<string>()
  const [selected, setSelected] = useState<string>()
  const api = useListbox({
    selectionMode: "multiple",
    onValueChange: (details) => setReason(details.reason),
    onSelect: (details) => setSelected(details.value),
  })
  return (
    <Stack>
      <Listbox api={api} label="Frameworks" />
      <Hint>Click an item, or press Ctrl+A (Cmd+A on Mac).</Hint>
      <Logs>
        <Log label="value" value={show(api.value)} />
        <Log label="reason" value={show(reason)} />
        <Log label="onSelect" value={show(selected)} />
      </Logs>
    </Stack>
  )
}

const modes = ["single", "multiple", "extended"] as const

const modeHints = {
  single: "Click an item to replace the selection.",
  multiple: "Click to toggle. Shift+click or Shift+Arrow selects a range.",
  extended:
    "Ctrl+click (Cmd on Mac) toggles. Shift+click or Shift+Arrow selects a range.",
}

export function ListboxSelectionModes() {
  const [mode, setMode] = useState<(typeof modes)[number]>("extended")
  const api = useListbox({ selectionMode: mode })
  return (
    <Stack>
      <Row>
        {modes.map((item) => (
          <Ghost
            key={item}
            aria-pressed={mode === item}
            onClick={() => {
              setMode(item)
              api.clearValue()
            }}
          >
            {item}
          </Ghost>
        ))}
      </Row>
      <Listbox api={api} label="Frameworks" />
      <Hint lines={2}>{modeHints[mode]}</Hint>
      <Log label="value" value={show(api.value)} />
    </Stack>
  )
}

const files = listbox.collection({
  items: [
    { label: "invoice-0412.pdf", value: "invoice" },
    { label: "brand-guide.pdf", value: "brand-guide" },
    { label: "team-photo.jpg", value: "team-photo" },
    { label: "budget-2026.xlsx", value: "budget" },
    { label: "notes.md", value: "notes" },
  ],
})

export function ListboxSelectAll() {
  const api = useListbox({ collection: files, selectionMode: "multiple" })
  const selectAll = api.getSelectAllState()
  return (
    <Stack>
      <Listbox api={api} label="Files">
        <div className={styles.List} {...api.getListProps()}>
          <div className={styles.Item} {...api.getSelectAllProps()}>
            <span className={styles.Checkbox}>
              {selectAll.checked && <LuCheck />}
              {selectAll.indeterminate && <LuMinus />}
            </span>
            <span className={styles.ItemText}>Select all</span>
          </div>
          {api.collection.items.map((item) => (
            <ListItem key={item.value} api={api} item={item} />
          ))}
        </div>
      </Listbox>
      <Hint>Click Select all, or press Ctrl+A (Cmd+A on Mac).</Hint>
      <Log
        label="selected"
        value={`${api.value.length} of ${api.collection.size}`}
      />
    </Stack>
  )
}

export function ListboxDeselectable() {
  const api = useListbox({ deselectable: true, defaultValue: ["vue"] })
  return (
    <Stack>
      <Listbox api={api} label="Framework" />
      <Hint>Click Vue again, or press Escape.</Hint>
      <Log label="value" value={show(api.value)} />
    </Stack>
  )
}

export function ListboxSelectOnHighlight() {
  const api = useListbox({ selectOnHighlight: true, defaultValue: ["react"] })
  return (
    <Stack>
      <Listbox api={api} label="Framework" />
      <Hint>Use the arrow keys; the selection follows.</Hint>
      <Log label="value" value={show(api.value)} />
    </Stack>
  )
}

export function ListboxControlledHighlight() {
  const [highlightedValue, setHighlightedValue] = useState<string | null>(null)
  const [reason, setReason] = useState<string>()
  const api = useListbox({
    highlightedValue,
    onHighlightChange(details) {
      setHighlightedValue(details.highlightedValue)
      setReason(details.reason)
    },
  })
  return (
    <Stack>
      <Listbox api={api} label="Framework" />
      <Row>
        <Ghost
          onClick={() => {
            setHighlightedValue("svelte")
            api.focus()
          }}
        >
          Highlight Svelte
        </Ghost>
      </Row>
      <Hint>Use the arrow keys, type a letter, or click.</Hint>
      <Logs>
        <Log label="highlightedValue" value={show(highlightedValue)} />
        <Log label="reason" value={show(reason)} />
      </Logs>
    </Stack>
  )
}

const commands = listbox.collection({
  items: [
    { label: "New file", value: "new-file" },
    { label: "Open folder", value: "open-folder" },
    { label: "Save all", value: "save-all" },
    { label: "Close window", value: "close-window" },
  ],
})

export function ListboxVirtualFocus() {
  const api = useListbox({ virtualFocus: false })
  return (
    <Stack>
      <Listbox api={api} label="Frameworks" />
      <Hint>Tab into the list: focus moves with the arrow keys.</Hint>
      <Log label="highlighted" value={show(api.highlightedValue)} />
    </Stack>
  )
}

export function ListboxKeyboardHighlight() {
  const api = useListbox({ collection: commands, highlightOnHover: false })
  return (
    <Stack>
      <Listbox api={api} label="Commands">
        <div className={styles.List} {...api.getListProps()}>
          {api.collection.items.map((item) => (
            <ListItem key={item.value} api={api} item={item} />
          ))}
        </div>
      </Listbox>
      <Hint>
        Hover the items, then use the arrow keys: only the keys move the
        highlight.
      </Hint>
      <Logs>
        <Log label="highlightedValue" value={show(api.highlightedValue)} />
        <Log label="value" value={show(api.value)} />
      </Logs>
    </Stack>
  )
}

const regions = listbox.collection({
  items: [
    { label: "US East", value: "us-east" },
    { label: "US West", value: "us-west" },
    { label: "EU Central", value: "eu-central" },
    { label: "Asia Pacific", value: "ap-south", disabled: true },
  ],
  isItemDisabled: (item) => !!item.disabled,
})

export function ListboxDisabled() {
  const api = useListbox({ collection: regions, defaultValue: ["us-east"] })
  return (
    <Listbox api={api} label="Region">
      <div className={styles.List} {...api.getListProps()}>
        {api.collection.items.map((item) => (
          <div
            key={item.value}
            className={styles.Item}
            {...api.getItemProps({ item })}
          >
            <span
              className={styles.ItemText}
              {...api.getItemTextProps({ item })}
            >
              {item.label}
            </span>
            {item.disabled && <span className={styles.ItemHint}>Full</span>}
            <span
              className={styles.ItemIndicator}
              {...api.getItemIndicatorProps({ item })}
            >
              <LuCheck />
            </span>
          </div>
        ))}
      </div>
    </Listbox>
  )
}

export function ListboxDisabledListbox() {
  const api = useListbox({ disabled: true, defaultValue: ["vue"] })
  return (
    <Stack>
      <Listbox api={api} label="Framework" />
      <Hint>Tab skips the list, and clicks do nothing.</Hint>
    </Stack>
  )
}

export function ListboxForm() {
  const api = useListbox({ selectionMode: "multiple" })
  const [submitted, setSubmitted] = useState("—")
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        const formData = new FormData(event.currentTarget)
        setSubmitted(show(formData.getAll("frameworks")))
      }}
      onReset={() => {
        api.clearValue()
        setSubmitted("—")
      }}
    >
      <Stack>
        <Listbox api={api} label="Frameworks" />
        {api.value.map((value) => (
          <input key={value} type="hidden" name="frameworks" value={value} />
        ))}
        <Row>
          <Ghost type="reset">Reset</Ghost>
          <Button type="submit">Submit</Button>
        </Row>
        <Log label="frameworks" value={submitted} />
      </Stack>
    </form>
  )
}

const countries: Item[] = [
  { label: "Brazil", value: "BR" },
  { label: "Canada", value: "CA" },
  { label: "Germany", value: "DE" },
  { label: "India", value: "IN" },
  { label: "Japan", value: "JP" },
  { label: "Kenya", value: "KE" },
  { label: "Nigeria", value: "NG" },
  { label: "United States", value: "US" },
]

const filter = createFilter({ sensitivity: "base" })

export function ListboxFiltering() {
  const [search, setSearch] = useState("")
  const collection = useMemo(
    () =>
      listbox.collection({
        items: countries.filter((item) =>
          filter.startsWith(item.label, search),
        ),
      }),
    [search],
  )
  const api = useListbox({ collection, typeahead: false })
  return (
    <Stack>
      <Listbox api={api} label="Country">
        <input
          className={styles.Input}
          {...api.getInputProps({ autoHighlight: true })}
          placeholder="Search countries…"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <div className={styles.List} {...api.getListProps()}>
          {api.collection.items.map((item) => (
            <ListItem key={item.value} api={api} item={item} />
          ))}
        </div>
        <div {...api.getEmptyProps()}>
          {api.collection.size === 0 && (
            <div className={styles.Empty}>No results</div>
          )}
        </div>
      </Listbox>
      <Hint>Type to filter, then press Enter to select the first match.</Hint>
    </Stack>
  )
}

const timezones = listbox.collection({
  items: [
    { label: "New York", value: "america-new-york", region: "Americas" },
    { label: "Chicago", value: "america-chicago", region: "Americas" },
    { label: "Los Angeles", value: "america-los-angeles", region: "Americas" },
    { label: "London", value: "europe-london", region: "Europe" },
    { label: "Berlin", value: "europe-berlin", region: "Europe" },
    { label: "Tokyo", value: "asia-tokyo", region: "Asia" },
    { label: "Singapore", value: "asia-singapore", region: "Asia" },
  ],
  groupBy: (item) => item.region,
})

export function ListboxGroups() {
  const api = useListbox({ collection: timezones })
  return (
    <Listbox api={api} label="Time zone">
      <div className={styles.List} {...api.getListProps()}>
        {timezones.group().map(([region, items]) => (
          <div
            key={region}
            className={styles.ItemGroup}
            {...api.getItemGroupProps({ id: region })}
          >
            <div
              className={styles.ItemGroupLabel}
              {...api.getItemGroupLabelProps({ htmlFor: region })}
            >
              {region}
            </div>
            {items.map((item) => (
              <ListItem key={item.value} api={api} item={item} />
            ))}
          </div>
        ))}
      </div>
    </Listbox>
  )
}

const colors = listbox.gridCollection({
  items: [
    { label: "Gray", value: "#71717a" },
    { label: "Red", value: "#dc2626" },
    { label: "Orange", value: "#ea580c" },
    { label: "Yellow", value: "#ca8a04" },
    { label: "Green", value: "#16a34a" },
    { label: "Teal", value: "#0d9488" },
    { label: "Blue", value: "#2563eb" },
    { label: "Purple", value: "#9333ea" },
  ],
  columnCount: 4,
})

export function ListboxGrid() {
  const api = useListbox({ collection: colors, defaultValue: ["#2563eb"] })
  return (
    <Stack>
      <Listbox api={api} label="Label color">
        <div className={styles.Grid} {...api.getListProps()}>
          {api.collection.items.map((item) => (
            <div
              key={item.value}
              className={styles.Item}
              {...api.getItemProps({ item })}
            >
              <span
                className={styles.Swatch}
                style={{ "--swatch": item.value } as React.CSSProperties}
              >
                <span {...api.getItemIndicatorProps({ item })}>
                  <LuCheck />
                </span>
              </span>
              <span
                className={styles.ItemText}
                {...api.getItemTextProps({ item })}
              >
                {item.label}
              </span>
            </div>
          ))}
        </div>
      </Listbox>
      <Hint>Use all four arrow keys.</Hint>
      <Log label="value" value={show(api.value)} />
    </Stack>
  )
}

const sizes = listbox.collection({
  items: [
    { label: "XS", value: "xs" },
    { label: "S", value: "s" },
    { label: "M", value: "m" },
    { label: "L", value: "l" },
    { label: "XL", value: "xl" },
  ],
})

export function ListboxHorizontal() {
  const api = useListbox({
    collection: sizes,
    orientation: "horizontal",
    defaultValue: ["m"],
  })
  return (
    <Stack>
      <Listbox api={api} label="Size">
        <div className={styles.List} {...api.getListProps()}>
          {api.collection.items.map((item) => (
            <div
              key={item.value}
              className={`${styles.Item} ${styles.Segment}`}
              {...api.getItemProps({ item })}
            >
              {item.label}
            </div>
          ))}
        </div>
      </Listbox>
      <Hint>Use the Left and Right arrow keys.</Hint>
      <Log label="value" value={show(api.value)} />
    </Stack>
  )
}

const logFiles = Array.from({ length: 1826 }, (_, index) => {
  const date = new Date(Date.UTC(2021, 0, 1 + index)).toISOString().slice(0, 10)
  return { label: `${date}.log`, value: date }
})

const logCollection = listbox.collection({ items: logFiles })

function useListVirtualizer(count: number) {
  const id = useId()
  const [virtualizer] = useState(
    () =>
      new ListVirtualizer<PropTypes>({
        id,
        normalizeProps,
        count,
        itemSize: 32,
        overscan: 6,
        observeScrollElementSize: true,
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

interface Place {
  label: string
  value: string
  children?: Place[]
}

const places: Place[] = [
  {
    label: "Canada",
    value: "ca",
    children: [
      {
        label: "Ontario",
        value: "ca-on",
        children: [
          { label: "Ottawa", value: "ottawa" },
          { label: "Toronto", value: "toronto" },
        ],
      },
      {
        label: "Quebec",
        value: "ca-qc",
        children: [
          { label: "Montreal", value: "montreal" },
          { label: "Quebec City", value: "quebec-city" },
        ],
      },
    ],
  },
  {
    label: "Nigeria",
    value: "ng",
    children: [
      { label: "Ibadan", value: "ibadan" },
      { label: "Lagos", value: "lagos" },
    ],
  },
  { label: "Singapore", value: "sg" },
]

export function ListboxDrillDown() {
  const [path, setPath] = useState<Place[]>([])
  const [selected, setSelected] = useState<Place[]>([])
  const [highlightedValue, setHighlightedValue] = useState<string | null>(null)
  const listRef = useRef<HTMLDivElement>(null)

  const parent = path.at(-1)
  const items = parent?.children ?? places

  const popoverService = useMachine(popover.machine, {
    id: useId(),
    initialFocusEl: () => listRef.current,
    onOpenChange({ open }) {
      if (!open) return
      setPath(selected.slice(0, -1))
      setHighlightedValue(selected.at(-1)?.value ?? places[0].value)
    },
  })
  const popoverApi = popover.connect(popoverService, normalizeProps)

  const goForward = (place: Place) => {
    if (!place.children) return
    setPath([...path, place])
    setHighlightedValue(place.children[0].value)
  }

  const goBack = () => {
    if (!parent) return
    setPath(path.slice(0, -1))
    setHighlightedValue(parent.value)
  }

  const api = useListbox({
    collection: listbox.collection({ items }),
    value: selected.map((place) => place.value),
    highlightedValue,
    onHighlightChange: (details) =>
      setHighlightedValue(details.highlightedValue),
    deselectable: true,
    onValueChange({ value }) {
      const place = items.find((item) => value.includes(item.value))
      if (place?.children) return goForward(place)
      // Empty when the user picks the selected item again: keep it and close
      if (place) setSelected([...path, place])
      popoverApi.setOpen(false)
    },
  })

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "ArrowRight" && api.highlightedItem) {
      goForward(api.highlightedItem)
    }
    if (event.key === "ArrowLeft") goBack()
  }

  return (
    <>
      <button
        className={popoverStyles.Trigger}
        {...popoverApi.getTriggerProps()}
      >
        {selected.map((place) => place.label).join(" / ") ||
          "Select a location"}
      </button>
      <Portal>
        <div
          className={popoverStyles.Positioner}
          {...popoverApi.getPositionerProps()}
        >
          <div
            className={`${popoverStyles.Content} ${styles.DrillDown}`}
            {...popoverApi.getContentProps()}
          >
            <div className={styles.DrillDownHeader}>
              {parent && (
                <button
                  type="button"
                  aria-label="Back"
                  className={styles.DrillDownBack}
                  onClick={() => {
                    goBack()
                    api.focus()
                  }}
                >
                  <LuChevronLeft />
                </button>
              )}
              <label className={styles.Label} {...api.getLabelProps()}>
                {parent?.label ?? "Location"}
              </label>
            </div>
            <div className={styles.Root} {...api.getRootProps()}>
              <div className={styles.Content} {...api.getContentProps()}>
                <div
                  ref={listRef}
                  className={styles.List}
                  {...mergeProps(api.getListProps(), { onKeyDown })}
                >
                  {items.map((item) => (
                    <div
                      key={item.value}
                      className={styles.Item}
                      {...api.getItemProps({ item })}
                    >
                      <span
                        className={styles.ItemText}
                        {...api.getItemTextProps({ item })}
                      >
                        {item.label}
                      </span>
                      <span
                        className={styles.ItemIndicator}
                        {...api.getItemIndicatorProps({ item })}
                      >
                        <LuCheck />
                      </span>
                      {item.children && <LuChevronRight />}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </Portal>
    </>
  )
}

export function ListboxVirtualized() {
  const { virtualizer, ref } = useListVirtualizer(logFiles.length)
  const api = useListbox({
    collection: logCollection,
    scrollToIndexFn(details) {
      virtualizer.scrollToIndex(details.index, {
        align: details.immediate ? "center" : "auto",
      })
    },
  })
  return (
    <Stack>
      <Listbox api={api} label={`Logs (${logFiles.length})`}>
        <div
          ref={ref}
          className={`${styles.List} ${styles.VirtualList}`}
          {...mergeProps(virtualizer.getRootProps(), api.getListProps())}
        >
          <div {...virtualizer.getContentProps()}>
            {virtualizer.getVirtualItems().map((virtualItem) => {
              const item = logFiles[virtualItem.index]
              return (
                <div
                  key={item.value}
                  className={styles.Item}
                  {...mergeProps(
                    virtualizer.getItemProps(virtualItem),
                    api.getItemProps({ item }),
                  )}
                >
                  <span className={styles.ItemText}>{item.label}</span>
                  <span
                    className={styles.ItemIndicator}
                    {...api.getItemIndicatorProps({ item })}
                  >
                    <LuCheck />
                  </span>
                </div>
              )
            })}
          </div>
        </div>
      </Listbox>
      <Hint>
        Press End, or type "2025-06", to jump to rows that aren't rendered yet.
      </Hint>
      <Log label="value" value={show(api.value)} />
    </Stack>
  )
}
