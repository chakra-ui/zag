import {
  mergeProps,
  normalizeProps,
  Portal,
  useMachine,
  type PropTypes,
} from "@zag-js/react"
import * as select from "@zag-js/select"
import { ListVirtualizer } from "@zag-js/virtualizer"
import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react"
import {
  LuCheck,
  LuChevronDown,
  LuChevronUp,
  LuCircle,
  LuCircleCheck,
  LuCircleDashed,
  LuCircleDot,
  LuCircleX,
  LuMinus,
  LuX,
} from "react-icons/lu"
import styles from "../../styles/machines/select.module.css"
import { Button, Ghost, Log, Row, Stack, show } from "./shared"

interface Country {
  label: string
  value: string
  disabled?: boolean
}

const countries: Country[] = [
  { label: "Nigeria", value: "NG" },
  { label: "Japan", value: "JP" },
  { label: "Korea", value: "KO" },
  { label: "Kenya", value: "KE" },
  { label: "United Kingdom", value: "UK" },
]

const defaultCollection = select.collection({ items: countries })

function useSelect(props: Partial<select.Props<any>> = {}) {
  const service = useMachine(select.machine, {
    id: useId(),
    collection: defaultCollection,
    ...props,
  })
  return select.connect(service, normalizeProps)
}

interface ControlProps {
  api: select.Api
  label?: string
  valueText?: React.ReactNode
  clearable?: boolean
}

function Control(props: ControlProps) {
  const { api } = props
  return (
    <>
      <label className={styles.Label} {...api.getLabelProps()}>
        {props.label ?? "Country"}
      </label>
      <div className={styles.Control} {...api.getControlProps()}>
        <button className={styles.Trigger} {...api.getTriggerProps()}>
          <span {...api.getValueTextProps()}>
            {props.valueText ?? (api.valueAsString || "Select option")}
          </span>
          <span className={styles.Indicator} {...api.getIndicatorProps()}>
            <LuChevronDown />
          </span>
        </button>
        {props.clearable && (
          <button
            className={styles.ClearTrigger}
            {...api.getClearTriggerProps()}
          >
            <LuX />
          </button>
        )}
      </div>
    </>
  )
}

function Item(props: { api: select.Api; item: select.CollectionItem }) {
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

interface FieldProps extends ControlProps {
  children?: React.ReactNode
  contentClassName?: string
}

function Field(props: FieldProps) {
  const { api, children, contentClassName, ...controlProps } = props
  return (
    <div className={styles.Root} {...api.getRootProps()}>
      <Control api={api} {...controlProps} />
      <Portal>
        <div className={styles.Positioner} {...api.getPositionerProps()}>
          <div
            className={[styles.Content, contentClassName]
              .filter(Boolean)
              .join(" ")}
            {...api.getContentProps()}
          >
            {children ?? (
              <div className={styles.List} {...api.getListProps()}>
                {api.collection.items.map((item) => (
                  <Item
                    key={api.collection.getItemValue(item)}
                    api={api}
                    item={item}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </Portal>
    </div>
  )
}

function Groups(props: { api: select.Api }) {
  const { api } = props
  return (
    <>
      {api.collection.group().map(([group, items]) => (
        <div key={group} {...api.getItemGroupProps({ id: group })}>
          <div
            className={styles.GroupLabel}
            {...api.getItemGroupLabelProps({ htmlFor: group })}
          >
            {group}
          </div>
          {items.map((item) => (
            <Item
              key={api.collection.getItemValue(item)}
              api={api}
              item={item}
            />
          ))}
        </div>
      ))}
    </>
  )
}

export function SelectInitialValue() {
  const api = useSelect({ defaultValue: ["NG"] })
  return <Field api={api} />
}

export function SelectControlled() {
  const [value, setValue] = useState<string[]>(["JP"])
  const api = useSelect({
    value,
    onValueChange: (details) => setValue(details.value),
  })
  return (
    <Stack>
      <Field api={api} />
      <Row>
        <Ghost onClick={() => setValue(["KE"])}>Pick Kenya</Ghost>
        <Ghost onClick={() => setValue([])}>Clear</Ghost>
      </Row>
      <Log label="value" value={show(value)} />
    </Stack>
  )
}

interface Fruit {
  id: number
  fruit: string
  available: boolean
  quantity: number
}

const fruits = select.collection<Fruit>({
  items: [
    { id: 1, fruit: "Banana", available: true, quantity: 10 },
    { id: 2, fruit: "Apple", available: false, quantity: 5 },
    { id: 3, fruit: "Orange", available: true, quantity: 3 },
    { id: 4, fruit: "Mango", available: true, quantity: 0 },
    { id: 5, fruit: "Grape", available: false, quantity: 8 },
  ],
  itemToString: (item) => item.fruit,
  itemToValue: (item) => String(item.id),
  isItemDisabled: (item) => !item.available || item.quantity === 0,
  groupBy: (item) => (item.available ? "available" : "unavailable"),
  groupSort: ["available", "unavailable"],
})

export function SelectCustomObject() {
  const api = useSelect({ collection: fruits })
  return (
    <Stack>
      <Field api={api} label="Fruit">
        <div className={styles.List} {...api.getListProps()}>
          <Groups api={api} />
        </div>
      </Field>
      <Log label="value" value={show(api.value)} />
    </Stack>
  )
}

const withDisabled = select.collection<Country>({
  items: countries.map((item) => ({
    ...item,
    disabled: item.value === "JP" || item.value === "KE",
  })),
  isItemDisabled: (item) => !!item.disabled,
})

export function SelectDisabledItem() {
  const api = useSelect({ collection: withDisabled })
  return <Field api={api} />
}

const columns = select.collection({
  items: [
    { label: "Name", value: "name" },
    { label: "Email", value: "email" },
    { label: "Role", value: "role" },
    { label: "Team", value: "team" },
    { label: "Last active", value: "last-active" },
  ],
})

export function SelectMultiple() {
  const api = useSelect({
    collection: columns,
    multiple: true,
    defaultValue: ["name", "email", "role"],
  })
  return (
    <Field
      api={api}
      label="Columns"
      valueText={`${api.value.length} of ${columns.size} shown`}
    />
  )
}

export function SelectProgrammatic() {
  const api = useSelect()
  return (
    <Stack>
      <Field api={api} label="Ship to" />
      <Row>
        <Ghost onClick={() => api.selectValue("KE")}>Use my location</Ghost>
        <Ghost onClick={() => api.clearValue()}>Reset</Ghost>
      </Row>
    </Stack>
  )
}

export function SelectControlledOpen() {
  const [open, setOpen] = useState(false)
  const [reason, setReason] = useState<string>()
  const api = useSelect({
    open,
    onOpenChange(details) {
      setOpen(details.open)
      setReason(details.reason)
    },
  })
  return (
    <Stack>
      <Field api={api} />
      <Ghost onClick={() => setOpen((current) => !current)}>
        {open ? "Close" : "Open"} from outside
      </Ghost>
      <Log label="reason" value={show(reason)} />
    </Stack>
  )
}

export function SelectControlledHighlight() {
  const [highlightedValue, setHighlightedValue] = useState<string | null>(null)
  const api = useSelect({
    highlightedValue,
    onHighlightChange: (details) =>
      setHighlightedValue(details.highlightedValue),
  })
  return (
    <Stack>
      <Field api={api} />
      <Row>
        <Ghost
          onClick={() => {
            api.setOpen(true)
            setHighlightedValue("KE")
          }}
        >
          Highlight Kenya
        </Ghost>
      </Row>
      <Log label="highlighted" value={show(highlightedValue)} />
    </Stack>
  )
}

export function SelectPositioning() {
  const api = useSelect({ positioning: { placement: "right-start" } })
  return <Field api={api} />
}

export function SelectLoopFocus() {
  const api = useSelect({ loopFocus: true })
  return (
    <Stack>
      <Field api={api} />
      <Log label="highlighted" value={show(api.highlightedValue)} />
    </Stack>
  )
}

export function SelectKeyboardHighlight() {
  const api = useSelect({ highlightOnHover: false })
  return (
    <Stack>
      <Field api={api} />
      <Log label="highlighted" value={show(api.highlightedValue)} />
    </Stack>
  )
}

export function SelectVirtualFocus() {
  const api = useSelect({ virtualFocus: false })
  return (
    <Stack>
      <Field api={api} />
      <Log label="highlighted" value={show(api.highlightedValue)} />
    </Stack>
  )
}

export function SelectModal() {
  const api = useSelect({ modal: true })
  return (
    <Stack>
      <Field api={api} />
      <Log label="modal" value="true" />
    </Stack>
  )
}

export function SelectDeselectable() {
  const api = useSelect({ deselectable: true, defaultValue: ["NG"] })
  return (
    <Stack>
      <Field api={api} />
      <Log label="value" value={show(api.value)} />
    </Stack>
  )
}

export function SelectValueChange() {
  const [details, setDetails] = useState<unknown>(null)
  const api = useSelect({
    onValueChange: (details) =>
      setDetails({ value: details.value, reason: details.reason }),
  })
  return (
    <Stack>
      <Field api={api} />
      <Log label="onValueChange" value={show(details)} />
    </Stack>
  )
}

const regions = select.collection({
  items: [
    { label: "Nigeria", value: "NG", group: "Africa" },
    { label: "Kenya", value: "KE", group: "Africa" },
    { label: "Japan", value: "JP", group: "Asia" },
    { label: "Korea", value: "KO", group: "Asia" },
    { label: "United Kingdom", value: "UK", group: "Europe" },
  ],
  groupBy: (item) => item.group,
})

export function SelectGroups() {
  const api = useSelect({ collection: regions })
  return (
    <Field api={api}>
      <div className={styles.List} {...api.getListProps()}>
        <Groups api={api} />
      </div>
    </Field>
  )
}

function useSearchSelect(props: Partial<select.Props<Country>> = {}) {
  const [search, setSearch] = useState("")
  const collection = useMemo(
    () =>
      select.collection({
        items: countries.filter((item) =>
          item.label.toLowerCase().includes(search.toLowerCase()),
        ),
      }),
    [search],
  )
  const api = useSelect({
    collection,
    popupType: "dialog",
    onOpenChange(details) {
      if (!details.open) setSearch("")
    },
    ...props,
  })
  return { api, search, setSearch }
}

export function SelectSearch() {
  const inputRef = useRef<HTMLInputElement>(null)
  const { api, search, setSearch } = useSearchSelect({
    initialFocusEl: () => inputRef.current,
  })
  return (
    <Field api={api}>
      <input
        ref={inputRef}
        className={styles.Input}
        {...api.getInputProps()}
        aria-label="Filter countries"
        placeholder="Filter…"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
      />
      <div className={styles.List} {...api.getListProps()}>
        {api.collection.items.map((item) => (
          <Item key={item.value} api={api} item={item} />
        ))}
      </div>
      <div {...api.getEmptyProps()}>
        {api.collection.size === 0 && (
          <div className={styles.Empty}>No countries match</div>
        )}
      </div>
      <div className={styles.Footer}>
        {api.collection.size} of {countries.length}
      </div>
    </Field>
  )
}

const adjectives = [
  "Amber",
  "Arctic",
  "Azure",
  "Bold",
  "Brave",
  "Bright",
  "Calm",
  "Cedar",
  "Clever",
  "Cobalt",
  "Coral",
  "Crimson",
  "Daring",
  "Dusty",
  "Eager",
  "Electric",
  "Emerald",
  "Fading",
  "Fierce",
  "Gentle",
  "Golden",
  "Hidden",
  "Hollow",
  "Humble",
  "Icy",
  "Indigo",
  "Jade",
  "Jolly",
  "Keen",
  "Lively",
  "Lunar",
  "Misty",
  "Noble",
  "Olive",
  "Pale",
  "Proud",
  "Quiet",
  "Rapid",
  "Rusty",
  "Scarlet",
  "Silent",
  "Silver",
  "Solar",
  "Swift",
  "Tidal",
  "Umber",
  "Velvet",
  "Wild",
  "Young",
  "Zesty",
]

const nouns = [
  "Anchor",
  "Antelope",
  "Arrow",
  "Aspen",
  "Badger",
  "Basin",
  "Beacon",
  "Bear",
  "Birch",
  "Bison",
  "Breeze",
  "Brook",
  "Canyon",
  "Cedar",
  "Cliff",
  "Comet",
  "Condor",
  "Cove",
  "Coyote",
  "Crane",
  "Creek",
  "Crow",
  "Dawn",
  "Delta",
  "Dune",
  "Eagle",
  "Ember",
  "Falcon",
  "Fern",
  "Finch",
  "Fjord",
  "Forest",
  "Fox",
  "Frost",
  "Gale",
  "Garnet",
  "Glacier",
  "Gorge",
  "Grove",
  "Harbor",
  "Hawk",
  "Heron",
  "Hill",
  "Island",
  "Jaguar",
  "Juniper",
  "Kestrel",
  "Lagoon",
  "Lark",
  "Lynx",
  "Maple",
  "Marsh",
  "Meadow",
  "Mesa",
  "Mist",
  "Moose",
  "Moth",
  "Oak",
  "Ocean",
  "Orchid",
  "Osprey",
  "Otter",
  "Owl",
  "Panther",
  "Peak",
  "Pine",
  "Plover",
  "Prairie",
  "Quail",
  "Rain",
  "Raven",
  "Reef",
  "Ridge",
  "River",
  "Robin",
  "Sage",
  "Salmon",
  "Sparrow",
  "Spruce",
  "Stone",
  "Storm",
  "Summit",
  "Swan",
  "Thicket",
  "Thunder",
  "Tide",
  "Tiger",
  "Trail",
  "Tundra",
  "Valley",
  "Viper",
  "Vole",
  "Walrus",
  "Willow",
  "Wolf",
  "Wren",
  "Yak",
  "Yarrow",
  "Zebra",
  "Zephyr",
]

const manyItems = adjectives.flatMap((adjective) =>
  nouns.map((noun) => ({
    label: `${adjective} ${noun}`,
    value: `${adjective}-${noun}`.toLowerCase(),
  })),
)

const manyCollection = select.collection({ items: manyItems })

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

const countriesWithCities = [
  {
    label: "Canada",
    value: "ca",
    cities: [
      { label: "Montreal", value: "montreal" },
      { label: "Toronto", value: "toronto" },
    ],
  },
  {
    label: "Nigeria",
    value: "ng",
    cities: [
      { label: "Ibadan", value: "ibadan" },
      { label: "Lagos", value: "lagos" },
    ],
  },
]

export function SelectDependent() {
  const [country, setCountry] = useState<string | null>(null)
  const [city, setCity] = useState<string | null>(null)

  const countryApi = useSelect({
    collection: select.collection({ items: countriesWithCities }),
    value: country ? [country] : [],
    onValueChange(details) {
      setCountry(details.value[0] ?? null)
      setCity(null)
    },
  })

  const cities =
    countriesWithCities.find((item) => item.value === country)?.cities ?? []

  const cityApi = useSelect({
    collection: select.collection({ items: cities }),
    disabled: cities.length === 0,
    value: city ? [city] : [],
    onValueChange: (details) => setCity(details.value[0] ?? null),
  })

  return (
    <Stack>
      <Field api={countryApi} />
      <Field api={cityApi} label="City" />
    </Stack>
  )
}

export function SelectVirtualized() {
  const { virtualizer, ref } = useListVirtualizer(manyItems.length)
  const api = useSelect({
    collection: manyCollection,
    scrollToIndexFn(details) {
      virtualizer.scrollToIndex(details.index, {
        align: details.immediate ? "center" : "auto",
      })
    },
  })
  return (
    <Field api={api} label="Codename">
      <div
        className={styles.VirtualList}
        ref={ref}
        {...mergeProps(virtualizer.getRootProps(), api.getListProps())}
      >
        <div {...virtualizer.getContentProps()}>
          {virtualizer.getVirtualItems().map((virtualItem) => {
            const item = manyItems[virtualItem.index]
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
    </Field>
  )
}

export function SelectMaxSelected() {
  const api = useSelect({ multiple: true, maxSelected: 2 })
  return (
    <Stack>
      <Field api={api} label="Countries" />
      <span className={styles.Hint}>
        {api.isMaxSelected ? "Limit reached" : "Pick up to 2"}
      </span>
    </Stack>
  )
}

export function SelectSelectAll() {
  const api = useSelect({ multiple: true })
  const selectAll = api.getSelectAllState()
  return (
    <Field api={api} label="Countries">
      <div className={styles.List} {...api.getListProps()}>
        <div className={styles.Item} {...api.getSelectAllProps()}>
          <span className={styles.ItemText}>Select all</span>
          <span className={styles.ItemIndicator}>
            {selectAll.indeterminate ? (
              <LuMinus />
            ) : selectAll.checked ? (
              <LuCheck />
            ) : null}
          </span>
        </div>
        <div className={styles.Separator} />
        {api.collection.items.map((item) => (
          <Item key={item.value} api={api} item={item} />
        ))}
      </div>
    </Field>
  )
}

export function SelectClearTrigger() {
  const api = useSelect({ defaultValue: ["KE"] })
  return <Field api={api} clearable />
}

export function SelectFormatValue() {
  const api = useSelect({ multiple: true, defaultValue: ["NG", "KE", "JP"] })
  const [first, ...rest] = api.selectedItems
  const valueText = first
    ? rest.length
      ? `${first.label} +${rest.length}`
      : first.label
    : "Select countries"
  return <Field api={api} label="Countries" valueText={valueText} />
}

interface Status {
  label: string
  value: string
  icon: React.ElementType
}

const statuses = select.collection<Status>({
  items: [
    { label: "Backlog", value: "backlog", icon: LuCircleDashed },
    { label: "Todo", value: "todo", icon: LuCircle },
    { label: "In progress", value: "in-progress", icon: LuCircleDot },
    { label: "Done", value: "done", icon: LuCircleCheck },
    { label: "Canceled", value: "canceled", icon: LuCircleX },
  ],
})

export function SelectIcons() {
  const api = useSelect({ collection: statuses, defaultValue: ["in-progress"] })
  const selected: Status | undefined = api.selectedItems[0]
  return (
    <Field
      api={api}
      label="Status"
      valueText={
        selected ? (
          <span className={styles.ValueWithIcon}>
            <selected.icon />
            {selected.label}
          </span>
        ) : (
          "Select status"
        )
      }
    >
      <div className={styles.List} {...api.getListProps()}>
        {statuses.items.map((item) => (
          <div
            key={item.value}
            className={styles.Item}
            {...api.getItemProps({ item })}
          >
            <span className={styles.ItemIcon}>
              <item.icon />
            </span>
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
          </div>
        ))}
      </div>
    </Field>
  )
}

const fonts = select.collection({
  items: [
    "Arial",
    "Avenir",
    "Baskerville",
    "Courier New",
    "Didot",
    "Futura",
    "Garamond",
    "Georgia",
    "Gill Sans",
    "Helvetica",
    "Inter",
    "Menlo",
    "Optima",
    "Palatino",
    "Rockwell",
    "Tahoma",
    "Times New Roman",
    "Trebuchet MS",
    "Verdana",
  ].map((font) => ({ label: font, value: font })),
})

export function SelectAlignWithTrigger() {
  const api = useSelect({
    collection: fonts,
    defaultValue: ["Helvetica"],
    alignItemWithTrigger: true,
  })
  return (
    <Field api={api} label="Font" contentClassName={styles.Aligned}>
      <div
        className={styles.ScrollArrow}
        {...api.getScrollArrowProps({ placement: "top" })}
      >
        <LuChevronUp />
      </div>
      <div className={styles.List} {...api.getListProps()}>
        {fonts.items.map((item) => (
          <Item key={item.value} api={api} item={item} />
        ))}
      </div>
      <div
        className={styles.ScrollArrow}
        {...api.getScrollArrowProps({ placement: "bottom" })}
      >
        <LuChevronDown />
      </div>
    </Field>
  )
}

export function SelectFieldStates() {
  const [disabled, setDisabled] = useState(false)
  const [readOnly, setReadOnly] = useState(false)
  const [invalid, setInvalid] = useState(true)
  const api = useSelect({ disabled, readOnly, invalid, required: true })
  return (
    <Stack>
      <Field api={api} />
      {invalid && (
        <span className={styles.Hint} data-invalid="">
          Choose where you live
        </span>
      )}
      <Row>
        <Button aria-pressed={disabled} onClick={() => setDisabled((v) => !v)}>
          disabled
        </Button>
        <Button aria-pressed={readOnly} onClick={() => setReadOnly((v) => !v)}>
          readOnly
        </Button>
        <Button aria-pressed={invalid} onClick={() => setInvalid((v) => !v)}>
          invalid
        </Button>
      </Row>
    </Stack>
  )
}

export const selectExamples = {
  SelectInitialValue,
  SelectMultiple,
  SelectMaxSelected,
  SelectSelectAll,
  SelectControlled,
  SelectClearTrigger,
  SelectFormatValue,
  SelectIcons,
  SelectCustomObject,
  SelectDisabledItem,
  SelectProgrammatic,
  SelectControlledOpen,
  SelectControlledHighlight,
  SelectPositioning,
  SelectAlignWithTrigger,
  SelectLoopFocus,
  SelectKeyboardHighlight,
  SelectVirtualFocus,
  SelectModal,
  SelectDeselectable,
  SelectValueChange,
  SelectGroups,
  SelectSearch,
  SelectDependent,
  SelectVirtualized,
  SelectFieldStates,
}
