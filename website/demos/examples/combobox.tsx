import { createPageListCollection } from "@zag-js/collection"
import * as asyncList from "@zag-js/async-list"
import * as combobox from "@zag-js/combobox"
import * as dialog from "@zag-js/dialog"
import * as infiniteScroll from "@zag-js/infinite-scroll"
import { createFilter } from "@zag-js/utils/search"
import {
  mergeProps,
  normalizeProps,
  Portal,
  useMachine,
  type PropTypes,
} from "@zag-js/react"
import { ListVirtualizer } from "@zag-js/virtualizer"
import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react"
import styles from "../../styles/machines/combobox.module.css"
import dialogStyles from "../../styles/machines/dialog.module.css"
import { Ghost, Log, Row, Stack, show } from "./shared"
import {
  LuCheck,
  LuChevronDown,
  LuChevronLeft,
  LuChevronRight,
  LuMinus,
  LuX,
} from "react-icons/lu"

interface Country {
  label: string
  code: string
  disabled?: boolean
}

const countries: Country[] = [
  { label: "Nigeria", code: "NG" },
  { label: "Ghana", code: "GH" },
  { label: "Kenya", code: "KE" },
  { label: "Japan", code: "JP" },
  { label: "Canada", code: "CA" },
  { label: "United States", code: "US" },
  { label: "Australia", code: "AU" },
  { label: "Austria", code: "AT" },
  { label: "Malaysia", code: "MY" },
  { label: "Malta", code: "MT" },
  { label: "Togo", code: "TG" },
  { label: "Tunisia", code: "TN" },
]

const toCountries = (items: Country[]) =>
  combobox.collection({
    items,
    itemToValue: (item) => item.code,
    itemToString: (item) => item.label,
    isItemDisabled: (item) => !!item.disabled,
  })

const { contains } = createFilter({ sensitivity: "base" })

const matches = (text: string, query: string) => contains(text, query.trim())

interface Config<T> {
  items?: T[]
  toCollection?: (items: T[]) => combobox.Props<any>["collection"]
  filter?: (item: T, query: string) => boolean
}

function useCombobox<T = Country>(
  props: Partial<combobox.Props<any>> = {},
  config: Config<T> = {},
) {
  const items = (config.items ?? countries) as T[]
  const create = config.toCollection ?? (toCountries as never)
  const filter = config.filter
  const [query, setQuery] = useState(props.defaultInputValue ?? "")
  const collection = useMemo(() => {
    const base = create(items)!
    return create(
      items.filter((item) =>
        filter
          ? filter(item, query.trim())
          : matches(base.stringifyItem(item) ?? "", query),
      ),
    )
  }, [items, create, filter, query])
  const service = useMachine(combobox.machine, {
    id: useId(),
    placeholder: "Type a country",
    ...props,
    collection,
    onInputValueChange(details) {
      setQuery(details.reason === "input-change" ? details.inputValue : "")
      props.onInputValueChange?.(details)
    },
  })
  return combobox.connect(service, normalizeProps)
}

function Control(props: { api: combobox.Api; label?: string }) {
  const { api } = props
  return (
    <>
      <label className={styles.Label} {...api.getLabelProps()}>
        {props.label ?? "Country"}
      </label>
      <div className={styles.Control} {...api.getControlProps()}>
        <input className={styles.Input} {...api.getInputProps()} />
        <button {...api.getClearTriggerProps()}>
          <LuX />
        </button>
        <button className={styles.Trigger} {...api.getTriggerProps()}>
          <LuChevronDown />
        </button>
      </div>
    </>
  )
}

function Item(props: {
  api: combobox.Api
  item: any
  children?: React.ReactNode
}) {
  const { api, item } = props
  return (
    <div className={styles.Item} {...api.getItemProps({ item })}>
      <span className={styles.ItemText} {...api.getItemTextProps({ item })}>
        {props.children ?? api.collection.stringifyItem(item)}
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

function Empty(props: { api: combobox.Api }) {
  const { api } = props
  return (
    <div {...api.getEmptyProps()}>
      {api.collection.size === 0 && (
        <div className={styles.Empty}>No matches</div>
      )}
    </div>
  )
}

function Items(props: { api: combobox.Api }) {
  const { api } = props
  return (
    <>
      <Empty api={api} />
      <div className={styles.List} {...api.getListProps()}>
        {api.collection.items.map((item) => (
          <Item key={api.collection.getItemValue(item)} api={api} item={item} />
        ))}
      </div>
    </>
  )
}

function Field(props: {
  api: combobox.Api
  label?: string
  children?: React.ReactNode
  /** Replaces the default empty state and list */
  content?: React.ReactNode
}) {
  const { api } = props
  return (
    <div className={styles.Root} {...api.getRootProps()}>
      <Control api={api} label={props.label} />
      {props.children}
      <Portal>
        <div className={styles.Positioner} {...api.getPositionerProps()}>
          <div className={styles.Content} {...api.getContentProps()}>
            {props.content ?? <Items api={api} />}
          </div>
        </div>
      </Portal>
    </div>
  )
}

export function ComboboxControlled() {
  const [value, setValue] = useState(["NG"])
  const api = useCombobox({
    value,
    onValueChange: (details) => setValue(details.value),
  })
  return (
    <Stack>
      <Field api={api} />
      <Row>
        <Ghost onClick={() => setValue(["JP"])}>Pick Japan</Ghost>
        <Ghost onClick={() => setValue([])}>Clear</Ghost>
      </Row>
      <Log label="value" value={show(value)} />
    </Stack>
  )
}

export function ComboboxProgrammatic() {
  const api = useCombobox()
  return (
    <Stack>
      <Field api={api} />
      <Row>
        <Ghost onClick={() => api.selectValue("KE")}>Use my location</Ghost>
        <Ghost
          onClick={() => {
            api.setInputValue("Ma")
            api.setOpen(true)
            api.focus()
          }}
        >
          Search “Ma”
        </Ghost>
        <Ghost onClick={() => api.clearValue()}>Reset</Ghost>
      </Row>
      <Log label="value" value={show(api.value)} />
    </Stack>
  )
}

export function ComboboxFiltering() {
  const [inputValue, setInputValue] = useState("")
  const api = useCombobox({
    inputValue,
    onInputValueChange: (details) => setInputValue(details.inputValue),
  })
  return (
    <Stack>
      <Field api={api} />
      <Log
        label="inputValue"
        value={`${show(inputValue)} · ${api.collection.size} options`}
      />
    </Stack>
  )
}

export function ComboboxMultiple() {
  const api = useCombobox({ multiple: true })
  return (
    <Stack>
      <Field api={api} label="Countries" />
      <Log label="value" value={show(api.value)} />
    </Stack>
  )
}

interface Fruit {
  id: number
  fruit: string
  available: boolean
  quantity: number
}

const fruits: Fruit[] = [
  { id: 1, fruit: "Banana", available: true, quantity: 10 },
  { id: 2, fruit: "Apple", available: false, quantity: 5 },
  { id: 3, fruit: "Orange", available: true, quantity: 3 },
  { id: 4, fruit: "Mango", available: true, quantity: 0 },
  { id: 5, fruit: "Pear", available: true, quantity: 7 },
]

const toFruits = (items: Fruit[]) =>
  combobox.collection({
    items,
    itemToString: (item) => item.fruit,
    itemToValue: (item) => String(item.id),
    isItemDisabled: (item) => !item.available || item.quantity === 0,
  })

export function ComboboxCustomObject() {
  const api = useCombobox(
    { placeholder: "Type a fruit" },
    { items: fruits, toCollection: toFruits },
  )
  return (
    <Stack>
      <Field api={api} label="Fruit" />
      <Log label="value" value={show(api.value)} />
    </Stack>
  )
}

const withDisabled = countries.map((item) => ({
  ...item,
  disabled: item.code === "GH" || item.code === "JP",
}))

export function ComboboxDisabledItem() {
  const api = useCombobox({}, { items: withDisabled })
  return <Field api={api} />
}

export function ComboboxControlledOpen() {
  const [open, setOpen] = useState(false)
  const api = useCombobox({
    open,
    onOpenChange: (details) => setOpen(details.open),
  })
  return (
    <Stack>
      <Field api={api} />
      <Ghost onClick={() => setOpen((current) => !current)}>
        {open ? "Close" : "Open"} from outside
      </Ghost>
    </Stack>
  )
}

export function ComboboxOpenBehavior() {
  const [reason, setReason] = useState<string>()
  const api = useCombobox({
    openOnClick: true,
    openOnChange: ({ inputValue }) => inputValue.length >= 2,
    onOpenChange: (details) =>
      setReason(`${details.open} (${details.reason ?? "—"})`),
  })
  return (
    <Stack>
      <Field api={api} />
      <Log label="open" value={show(reason)} />
    </Stack>
  )
}

export function ComboboxPositioning() {
  const api = useCombobox({ positioning: { placement: "top-start" } })
  return <Field api={api} />
}

export function ComboboxModal() {
  const api = useCombobox({ modal: true })
  return (
    <Stack>
      <Field api={api} />
      <Log label="modal" value="true" />
    </Stack>
  )
}

export function ComboboxInline() {
  const api = useCombobox({ inline: true, placeholder: "Search countries" })
  return (
    <div className={styles.Root} {...api.getRootProps()}>
      <Control api={api} />
      <div className={styles.Content} data-inline="" {...api.getContentProps()}>
        <Items api={api} />
      </div>
    </div>
  )
}

export function ComboboxValueChange() {
  const [change, setChange] = useState<string>()
  const api = useCombobox({
    onValueChange: (details) =>
      setChange(`${show(details.value)} (${details.reason ?? "—"})`),
  })
  return (
    <Stack>
      <Field api={api} />
      <Log label="onValueChange" value={show(change)} />
    </Stack>
  )
}

export function ComboboxCustomValue() {
  const api = useCombobox({
    allowCustomValue: true,
    placeholder: "Type anything",
  })
  return (
    <Stack>
      <Field api={api} />
      <Log label="inputValue" value={show(api.inputValue)} />
    </Stack>
  )
}

export function ComboboxKeyboardHighlight() {
  const api = useCombobox({ highlightOnHover: false })
  return (
    <Stack>
      <Field api={api} />
      <Log label="highlightedValue" value={show(api.highlightedValue)} />
    </Stack>
  )
}

export function ComboboxAutoHighlight() {
  const api = useCombobox({ autoHighlight: true })
  return (
    <Stack>
      <Field api={api} />
      <Log label="highlightedValue" value={show(api.highlightedValue)} />
    </Stack>
  )
}

interface CountryWithKeywords extends Country {
  keywords: string[]
}

const countriesWithKeywords: CountryWithKeywords[] = [
  { label: "Germany", code: "DE", keywords: ["Deutschland"] },
  { label: "Japan", code: "JP", keywords: ["Nihon", "Nippon"] },
  { label: "Spain", code: "ES", keywords: ["España"] },
  { label: "Finland", code: "FI", keywords: ["Suomi"] },
  { label: "Switzerland", code: "CH", keywords: ["Schweiz", "Suisse"] },
  { label: "Greece", code: "GR", keywords: ["Hellas"] },
]

const { startsWith } = createFilter({ sensitivity: "base" })

const filterByKeywords = (item: CountryWithKeywords, query: string) =>
  [item.label, ...item.keywords].some((text) => startsWith(text, query))

export function ComboboxFilter() {
  const api = useCombobox(
    { placeholder: "Try “deutsch” or “suomi”" },
    { items: countriesWithKeywords, filter: filterByKeywords },
  )
  return <Field api={api} />
}

function Highlight(props: { text: string; query: string }) {
  const { text, query } = props
  const index = query ? text.toLowerCase().indexOf(query.toLowerCase()) : -1
  if (index === -1) return <>{text}</>
  const end = index + query.length
  return (
    <>
      {text.slice(0, index)}
      <mark className={styles.Mark}>{text.slice(index, end)}</mark>
      {text.slice(end)}
    </>
  )
}

export function ComboboxHighlightMatches() {
  const [query, setQuery] = useState("")
  const api = useCombobox({
    onInputValueChange: (details) =>
      setQuery(details.reason === "input-change" ? details.inputValue : ""),
  })
  return (
    <Field
      api={api}
      content={
        <>
          <Empty api={api} />
          <div className={styles.List} {...api.getListProps()}>
            {api.collection.items.map((item: Country) => (
              <Item key={item.code} api={api} item={item}>
                <Highlight text={item.label} query={query.trim()} />
              </Item>
            ))}
          </div>
        </>
      }
    />
  )
}

interface City {
  label: string
  value: string
  region: string
}

const cities: City[] = [
  { label: "Lagos", value: "lagos", region: "Africa" },
  { label: "Nairobi", value: "nairobi", region: "Africa" },
  { label: "Accra", value: "accra", region: "Africa" },
  { label: "Chicago", value: "chicago", region: "Americas" },
  { label: "Toronto", value: "toronto", region: "Americas" },
  { label: "São Paulo", value: "sao-paulo", region: "Americas" },
  { label: "Tokyo", value: "tokyo", region: "Asia" },
  { label: "Seoul", value: "seoul", region: "Asia" },
  { label: "Singapore", value: "singapore", region: "Asia" },
]

const toCities = (items: City[]) =>
  combobox.collection({ items, groupBy: (item) => item.region })

function GroupedItems(props: { api: combobox.Api }) {
  const { api } = props
  return (
    <>
      <Empty api={api} />
      <div className={styles.List} {...api.getListProps()}>
        {api.collection.group().map(([region, items], index) => (
          <div key={region}>
            {index > 0 && (
              <hr className={styles.Separator} {...api.getSeparatorProps()} />
            )}
            <div {...api.getItemGroupProps({ id: region })}>
              <div
                className={styles.ItemGroupLabel}
                {...api.getItemGroupLabelProps({ htmlFor: region })}
              >
                {region}
              </div>
              {items.map((item) => (
                <Item key={item.value} api={api} item={item} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </>
  )
}

export function ComboboxGroups() {
  const api = useCombobox(
    { placeholder: "Type a city" },
    { items: cities, toCollection: toCities },
  )
  return <Field api={api} label="City" content={<GroupedItems api={api} />} />
}

function ChipsField(props: { api: combobox.Api; label?: string }) {
  const { api } = props
  return (
    <div className={styles.Root} {...api.getRootProps()}>
      <label className={styles.Label} {...api.getLabelProps()}>
        {props.label ?? "Countries"}
      </label>
      <div className={styles.Control} {...api.getControlProps()}>
        <div className={styles.ChipGroup} {...api.getChipGroupProps()}>
          {api.selectedItems.map((item: Country) => (
            <span
              key={item.code}
              className={styles.Chip}
              {...api.getChipProps({ item })}
            >
              {item.label}
              <button
                className={styles.ChipRemoveTrigger}
                {...api.getChipRemoveTriggerProps({ item })}
              >
                <LuX />
              </button>
            </span>
          ))}
          <input
            className={styles.Input}
            {...api.getInputProps()}
            placeholder={api.hasSelectedItems ? "" : "Add countries"}
          />
        </div>
      </div>
      <Portal>
        <div className={styles.Positioner} {...api.getPositionerProps()}>
          <div className={styles.Content} {...api.getContentProps()}>
            <Items api={api} />
          </div>
        </div>
      </Portal>
    </div>
  )
}

export function ComboboxChips() {
  const [reason, setReason] = useState<string>()
  const api = useCombobox({
    multiple: true,
    defaultValue: ["NG", "JP"],
    onValueChange: (details) => setReason(details.reason),
  })
  return (
    <Stack>
      <ChipsField api={api} />
      <Log label="reason" value={show(reason)} />
    </Stack>
  )
}

export function ComboboxSelectAll() {
  const api = useCombobox({ multiple: true, placeholder: "Filter countries" })
  const selectAll = api.getSelectAllState()
  return (
    <Stack>
      <Field
        api={api}
        label="Countries"
        content={
          <>
            <Empty api={api} />
            <div className={styles.List} {...api.getListProps()}>
              <div className={styles.Item} {...api.getSelectAllProps()}>
                <span className={styles.Check}>
                  {selectAll.checked ? (
                    <LuCheck />
                  ) : selectAll.indeterminate ? (
                    <LuMinus />
                  ) : null}
                </span>
                {selectAll.checked ? "Unselect all" : "Select all"}
              </div>
              <hr className={styles.Separator} {...api.getSeparatorProps()} />
              {api.collection.items.map((item: Country) => (
                <Item key={item.code} api={api} item={item} />
              ))}
            </div>
          </>
        }
      />
      <Row>
        <Ghost onClick={() => api.selectAll()}>Select all</Ghost>
        <Ghost onClick={() => api.clearValue()}>Clear</Ghost>
      </Row>
      <Log label="value" value={show(api.value)} />
    </Stack>
  )
}

const MAX_SELECTED = 3

export function ComboboxMaxSelected() {
  const api = useCombobox({ multiple: true, maxSelected: MAX_SELECTED })
  return (
    <Stack>
      <ChipsField api={api} />
      <Log
        label="selected"
        value={`${api.value.length} / ${MAX_SELECTED}${api.isMaxSelected ? " (max)" : ""}`}
      />
    </Stack>
  )
}

const toItem = (label: string): Country => ({
  label,
  code: label.toLowerCase(),
})

const labels = ["Bug", "Feature", "Enhancement", "Documentation"].map(toItem)

function CreateItem(props: { api: combobox.Api }) {
  const { api } = props
  const create = api.getCreateItemState()
  return (
    <div className={styles.CreateItem} {...api.getCreateItemProps()}>
      {create.pending
        ? `Creating “${create.inputValue}”…`
        : `Create “${create.inputValue}”`}
      {create.error && (
        <span className={styles.CreateError}>{create.error.message}</span>
      )}
    </div>
  )
}

function CreatableItems(props: { api: combobox.Api }) {
  const { api } = props
  return (
    <div className={styles.List} {...api.getListProps()}>
      {api.collection.items.map((item: Country) => (
        <Item key={item.code} api={api} item={item} />
      ))}
      <CreateItem api={api} />
    </div>
  )
}

export function ComboboxCreate() {
  const [items, setItems] = useState(labels)
  const api = useCombobox(
    {
      placeholder: "Search or create",
      autoHighlight: true,
      onCreate({ inputValue }) {
        const item = toItem(inputValue)
        setItems((prev) => [...prev, item])
        return item.code
      },
    },
    { items },
  )
  return (
    <Stack>
      <Field api={api} label="Label" content={<CreatableItems api={api} />} />
      <Log label="value" value={show(api.value)} />
    </Stack>
  )
}

// Fake server: slow, abortable, and rejects labels starting with "x"
function saveLabel(label: string, signal: AbortSignal) {
  return new Promise<Country>((resolve, reject) => {
    const timer = setTimeout(() => {
      if (/^x/i.test(label)) reject(new Error(`“${label}” is reserved`))
      else resolve(toItem(label))
    }, 1000)
    signal.addEventListener("abort", () => {
      clearTimeout(timer)
      reject(signal.reason)
    })
  })
}

export function ComboboxCreateAsync() {
  const [items, setItems] = useState(labels)
  const api = useCombobox(
    {
      placeholder: "Try “Xylophone” to fail",
      autoHighlight: true,
      async onCreate({ inputValue, signal }) {
        const item = await saveLabel(inputValue, signal)
        setItems((prev) => [...prev, item])
        return item.code
      },
    },
    { items },
  )
  return (
    <Stack>
      <Field api={api} label="Label" content={<CreatableItems api={api} />} />
      <Log label="value" value={show(api.value)} />
    </Stack>
  )
}

export function ComboboxInputInPopup() {
  const api = useCombobox({
    popupType: "dialog",
    selectionBehavior: "clear",
    autoHighlight: true,
    placeholder: "Search",
  })
  return (
    <div className={styles.Root} {...api.getRootProps()}>
      <label className={styles.Label} {...api.getLabelProps()}>
        Country
      </label>
      <div {...api.getControlProps()}>
        <button
          className={styles.SelectTrigger}
          {...api.getTriggerProps({ focusable: true })}
        >
          {api.valueAsString || "Select a country"}
          <LuChevronDown aria-hidden />
        </button>
      </div>
      <Portal>
        <div className={styles.Positioner} {...api.getPositionerProps()}>
          <div className={styles.Content} {...api.getContentProps()}>
            <input className={styles.PopupInput} {...api.getInputProps()} />
            <Items api={api} />
          </div>
        </div>
      </Portal>
    </div>
  )
}

// Every time zone the browser knows, about 400
const manyItems = Intl.supportedValuesOf("timeZone").map((zone) => ({
  label: zone.replaceAll("_", " ").replaceAll("/", " / "),
  value: zone,
}))
const ITEM_SIZE = 32

function useListVirtualizer(count: number) {
  const id = useId()
  const [virtualizer] = useState(
    () =>
      new ListVirtualizer<PropTypes>({
        id,
        normalizeProps,
        count,
        itemSize: ITEM_SIZE,
        overscan: 6,
        observeScrollElementSize: true,
      }),
  )
  useSyncExternalStore(
    virtualizer.subscribe,
    virtualizer.getSnapshot,
    virtualizer.getSnapshot,
  )
  useLayoutEffect(() => virtualizer.updateOptions({ count }))
  const ref = useCallback(
    (element: HTMLElement | null) => {
      if (element) virtualizer.init(element)
    },
    [virtualizer],
  )
  useEffect(() => () => virtualizer.destroy(), [virtualizer])
  return { virtualizer, ref }
}

const toManyItems = (items: typeof manyItems) => combobox.collection({ items })

export function ComboboxVirtualized() {
  const [count, setCount] = useState(manyItems.length)
  const { virtualizer, ref } = useListVirtualizer(count)
  const api = useCombobox(
    {
      placeholder: "Search time zones",
      scrollToIndexFn(details) {
        virtualizer.scrollToIndex(details.index, {
          align: details.immediate ? "center" : "auto",
        })
      },
    },
    { items: manyItems, toCollection: toManyItems },
  )
  const items = api.collection.items
  // The virtualizer's count follows the filtered list
  if (items.length !== count) setCount(items.length)
  return (
    <Field
      api={api}
      label="Time zone"
      content={
        <>
          <Empty api={api} />
          <div
            className={styles.VirtualList}
            ref={ref}
            {...mergeProps(virtualizer.getRootProps(), api.getListProps())}
          >
            <div {...virtualizer.getContentProps()}>
              {virtualizer.getVirtualItems().map((virtualItem) => {
                const item = items[virtualItem.index]
                if (!item) return null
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
        </>
      }
    />
  )
}

interface Place {
  value: string
  label: string
  parent?: string
}

const places: Place[] = [
  { value: "africa", label: "Africa" },
  { value: "nigeria", label: "Nigeria", parent: "africa" },
  { value: "lagos", label: "Lagos", parent: "nigeria" },
  { value: "abuja", label: "Abuja", parent: "nigeria" },
  { value: "kenya", label: "Kenya", parent: "africa" },
  { value: "nairobi", label: "Nairobi", parent: "kenya" },
  { value: "mombasa", label: "Mombasa", parent: "kenya" },
  { value: "asia", label: "Asia" },
  { value: "japan", label: "Japan", parent: "asia" },
  { value: "tokyo", label: "Tokyo", parent: "japan" },
  { value: "osaka", label: "Osaka", parent: "japan" },
  { value: "kyoto", label: "Kyoto", parent: "japan" },
  { value: "india", label: "India", parent: "asia" },
  { value: "mumbai", label: "Mumbai", parent: "india" },
  { value: "bengaluru", label: "Bengaluru", parent: "india" },
  { value: "europe", label: "Europe" },
  { value: "france", label: "France", parent: "europe" },
  { value: "paris", label: "Paris", parent: "france" },
  { value: "lyon", label: "Lyon", parent: "france" },
  { value: "germany", label: "Germany", parent: "europe" },
  { value: "berlin", label: "Berlin", parent: "germany" },
  { value: "munich", label: "Munich", parent: "germany" },
]

const placePages = createPageListCollection<Place>({ items: places })

export function ComboboxCommandPalette() {
  const [value, setValue] = useState<string[]>([])
  const [open, setOpen] = useState(false)
  const [pages, setPages] = useState(placePages)
  const [query, setQuery] = useState("")

  // While searching, show matching cities from every level
  const collection = query.trim()
    ? pages.setItems(
        pages
          .getDescendants(null)
          .filter((item) => !pages.isPage(item) && matches(item.label, query)),
      )
    : pages

  const service = useMachine(combobox.machine, {
    id: useId(),
    collection,
    popupType: "dialog",
    selectionBehavior: "clear",
    closeOnSelect: false,
    autoHighlight: true,
    placeholder: pages.pageItem ? `Search ${pages.pageItem.label}` : "Search",
    value,
    open,
    onOpenChange(details) {
      setOpen(details.open)
      // Open at the selected city's level
      const selected = pages.getItem(value[0])
      if (details.open) setPages(pages.reset(selected?.parent))
    },
    onInputValueChange(details) {
      setQuery(details.reason === "input-change" ? details.inputValue : "")
    },
    onSelect({ itemValue }) {
      const item = pages.getItem(itemValue)
      if (item && pages.isPage(item)) {
        setPages(pages.setPage(itemValue))
        return
      }
      setValue([itemValue])
      setOpen(false)
    },
  })

  const api = combobox.connect(service, normalizeProps)

  const goUp = () => setPages(pages.up())

  // Coming back up, highlight the branch you left
  const { highlightedValue } = pages.restore
  useEffect(() => {
    if (highlightedValue) api.setHighlightedValue(highlightedValue)
  }, [pages])

  const selected = pages.getItem(value[0])

  return (
    <Stack>
      <div className={styles.Root} {...api.getRootProps()}>
        <label className={styles.Label} {...api.getLabelProps()}>
          City
        </label>
        <div {...api.getControlProps()}>
          <button
            className={styles.SelectTrigger}
            {...api.getTriggerProps({ focusable: true })}
          >
            {selected ? selected.label : "Select a city"}
            <LuChevronDown aria-hidden />
          </button>
        </div>
        <Portal>
          <div className={styles.Positioner} {...api.getPositionerProps()}>
            <div className={styles.Content} {...api.getContentProps()}>
              <input
                className={styles.PopupInput}
                {...mergeProps(api.getInputProps(), {
                  onKeyDown(event: React.KeyboardEvent) {
                    // Backspace in an empty search goes up a level
                    if (event.key !== "Backspace" || query || !pages.page)
                      return
                    event.preventDefault()
                    goUp()
                  },
                })}
              />
              {pages.pageItem && !query && (
                <button
                  type="button"
                  className={styles.BackTrigger}
                  onClick={goUp}
                >
                  <LuChevronLeft aria-hidden />
                  {pages.pageItem.label}
                </button>
              )}
              <div {...api.getEmptyProps()}>
                {collection.size === 0 && (
                  <div className={styles.Empty}>No cities match</div>
                )}
              </div>
              <div
                className={styles.List}
                {...api.getListProps()}
                aria-label={pages.pageItem?.label ?? "Regions"}
              >
                {collection.items.map((item) => (
                  <div
                    key={item.value}
                    className={styles.Item}
                    {...api.getItemProps({ item, persistFocus: true })}
                  >
                    <span className={styles.ItemText}>
                      {query && (
                        <span className={styles.ItemParents}>
                          {pages
                            .getAncestors(item, null)
                            .map((page) => page.label)
                            .join(" / ")}
                          {" / "}
                        </span>
                      )}
                      {item.label}
                    </span>
                    {pages.isPage(item) ? (
                      <LuChevronRight
                        aria-hidden
                        className={styles.ItemBranch}
                      />
                    ) : (
                      <span
                        className={styles.ItemIndicator}
                        {...api.getItemIndicatorProps({ item })}
                      >
                        <LuCheck />
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Portal>
      </div>
      <Log label="value" value={show(value)} />
    </Stack>
  )
}

interface Command {
  value: string
  label: string
  shortcut: string
}

const commands = combobox.collection<Command>({
  items: [
    { value: "new-file", label: "New file", shortcut: "N" },
    { value: "open-recent", label: "Open recent", shortcut: "O" },
    { value: "toggle-theme", label: "Toggle theme", shortcut: "T" },
    { value: "settings", label: "Open settings", shortcut: "," },
    { value: "sign-out", label: "Sign out", shortcut: "Q" },
  ],
})

export function ComboboxRenderInDialog() {
  const [lastCommand, setLastCommand] = useState<string | null>(null)
  const [query, setQuery] = useState("")

  const dialogService = useMachine(dialog.machine, {
    id: useId(),
    onOpenChange(details) {
      if (!details.open) setQuery("")
    },
  })
  const dialogApi = dialog.connect(dialogService, normalizeProps)

  const service = useMachine(combobox.machine, {
    id: useId(),
    collection: commands.filter((label) => matches(label, query)),
    inline: true,
    autoHighlight: true,
    value: [],
    selectionBehavior: "clear",
    placeholder: "Type a command",
    onInputValueChange(details) {
      setQuery(details.inputValue)
    },
    // Run the command instead of keeping it as a value
    onSelect({ itemValue }) {
      setLastCommand(commands.find(itemValue)?.label ?? null)
      dialogApi.setOpen(false)
    },
  })
  const api = combobox.connect(service, normalizeProps)

  return (
    <Stack>
      <button className={dialogStyles.Button} {...dialogApi.getTriggerProps()}>
        Open command menu
      </button>
      {dialogApi.open && (
        <Portal>
          <div
            className={dialogStyles.Backdrop}
            {...dialogApi.getBackdropProps()}
          />
          <div
            className={dialogStyles.Positioner}
            {...dialogApi.getPositionerProps()}
          >
            <div
              className={`${dialogStyles.Content} ${styles.CommandMenu}`}
              {...dialogApi.getContentProps()}
              aria-label="Command menu"
            >
              <div {...api.getRootProps()}>
                <input className={styles.PopupInput} {...api.getInputProps()} />
                <div
                  className={styles.Content}
                  data-inline=""
                  {...api.getContentProps()}
                >
                  <div {...api.getEmptyProps()}>
                    {api.collection.size === 0 && (
                      <div className={styles.Empty}>No commands match</div>
                    )}
                  </div>
                  <div className={styles.List} {...api.getListProps()}>
                    {api.collection.items.map((item: Command) => (
                      <div
                        key={item.value}
                        className={styles.Item}
                        {...api.getItemProps({ item, persistFocus: true })}
                      >
                        <span className={styles.ItemText}>{item.label}</span>
                        <kbd className={styles.Shortcut}>⌘{item.shortcut}</kbd>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Portal>
      )}
      <Log label="last command" value={lastCommand ?? "–"} />
    </Stack>
  )
}

interface Person {
  name: string
  username: string
}

const people: Person[] = [
  { name: "Ada Lovelace", username: "ada" },
  { name: "Alan Turing", username: "alan" },
  { name: "Grace Hopper", username: "grace" },
  { name: "Katherine Johnson", username: "katherine" },
  { name: "Linus Torvalds", username: "linus" },
  { name: "Margaret Hamilton", username: "margaret" },
  { name: "Tim Berners-Lee", username: "tim" },
]

// A fake server: slow, and aborted when the query changes
function searchPeople(query: string, signal?: AbortSignal) {
  return new Promise<Person[]>((resolve, reject) => {
    const timer = setTimeout(() => {
      resolve(people.filter((person) => matches(person.name, query)))
    }, 600)
    signal?.addEventListener("abort", () => {
      clearTimeout(timer)
      reject(new DOMException("Aborted", "AbortError"))
    })
  })
}

export function ComboboxAsync() {
  const listService = useMachine(
    asyncList.machine as asyncList.Machine<Person>,
    {
      autoReload: true,
      keepPreviousItems: true,
      async load({ signal, filter }) {
        return { items: await searchPeople(filter ?? "", signal) }
      },
    },
  )
  const list = asyncList.connect(listService)

  const service = useMachine(combobox.machine, {
    id: useId(),
    collection: combobox.collection({
      items: list.items,
      itemToValue: (item) => item.username,
      itemToString: (item) => item.name,
    }),
    placeholder: "Search people",
    loading: list.isLoading,
    onInputValueChange({ inputValue, reason }) {
      // Selecting an item fills the input; that shouldn't search again
      if (reason === "item-select") return
      list.setFilter(inputValue)
    },
  })
  const api = combobox.connect(service, normalizeProps)

  return (
    <Field
      api={api}
      label="Assignee"
      content={
        <>
          {list.isLoading && list.isEmpty && (
            <div className={styles.Status}>Searching…</div>
          )}
          <div {...api.getEmptyProps()}>
            {list.isEmpty && !list.isLoading && (
              <div className={styles.Empty}>No people found</div>
            )}
          </div>
          <div className={styles.List} {...api.getListProps()}>
            {list.items.map((item) => (
              <Item key={item.username} api={api} item={item} />
            ))}
          </div>
        </>
      }
    />
  )
}

const PAGE_SIZE = 15

// A fake server that returns one page of matches at a time
function searchTimeZones(query: string, page: number, signal?: AbortSignal) {
  return new Promise<{ items: typeof manyItems; hasMore: boolean }>(
    (resolve, reject) => {
      const timer = setTimeout(() => {
        const matching = manyItems.filter((zone) => matches(zone.label, query))
        const start = page * PAGE_SIZE
        resolve({
          items: matching.slice(start, start + PAGE_SIZE),
          hasMore: start + PAGE_SIZE < matching.length,
        })
      }, 500)
      signal?.addEventListener("abort", () => {
        clearTimeout(timer)
        reject(new DOMException("Aborted", "AbortError"))
      })
    },
  )
}

export function ComboboxLoadMore() {
  const listService = useMachine(
    asyncList.machine as asyncList.Machine<(typeof manyItems)[number]>,
    {
      autoReload: true,
      async load({ signal, filter, cursor }) {
        const page = cursor ? Number(cursor) : 0
        const result = await searchTimeZones(filter ?? "", page, signal)
        return {
          items: result.items,
          cursor: result.hasMore ? String(page + 1) : undefined,
        }
      },
    },
  )
  const list = asyncList.connect(listService)

  const scrollService = useMachine(infiniteScroll.machine, {
    id: useId(),
    count: list.items.length,
    hasMore: list.hasMore,
    loading: list.isLoading,
    onLoadMore: () => list.loadMore(),
  })
  const scroll = infiniteScroll.connect(scrollService, normalizeProps)

  const service = useMachine(combobox.machine, {
    id: useId(),
    collection: combobox.collection({
      items: list.items,
    }),
    placeholder: "Search time zones",
    loopFocus: false,
    // Only the first page counts as a search
    loading: list.isLoading && !list.isLoadingMore,
    onInputValueChange({ inputValue, reason }) {
      if (reason !== "item-select") list.setFilter(inputValue)
    },
  })
  const api = combobox.connect(service, normalizeProps)

  return (
    <Stack>
      <Field
        api={api}
        label="Time zone"
        content={
          <div className={styles.List} {...api.getListProps()}>
            {list.items.map((item) => (
              <Item key={item.value} api={api} item={item} />
            ))}
            <div {...scroll.getSentinelProps()} />
            {list.isLoading && (
              <div className={styles.Status}>
                {list.isLoadingMore ? "Loading more…" : "Searching…"}
              </div>
            )}
          </div>
        }
      />
      <Log
        label="loaded"
        value={`${list.items.length} of ${manyItems.length} time zones`}
      />
    </Stack>
  )
}
