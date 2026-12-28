import * as menu from "@zag-js/menu"
import { mergeProps, normalizeProps, Portal, useMachine } from "@zag-js/react"
import { ListVirtualizer } from "@zag-js/virtualizer"
import type { PropTypes } from "@zag-js/react"
import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useState,
  useSyncExternalStore,
} from "react"
import { LuCheck, LuChevronDown } from "react-icons/lu"
import styles from "../../styles/machines/menu.module.css"
import { Ghost, Log, Row, Stack } from "./shared"

const items = [
  { label: "Edit", value: "edit" },
  { label: "Duplicate", value: "duplicate" },
  { label: "Archive", value: "archive" },
  { label: "Delete", value: "delete" },
]

function useMenu(props: Partial<menu.Props> = {}) {
  const service = useMachine(menu.machine, { id: useId(), ...props })
  return menu.connect(service, normalizeProps)
}

function Trigger(props: { api: menu.Api; label?: string; value?: string }) {
  const { api, label = "Actions", value } = props
  return (
    <button className={styles.Trigger} {...api.getTriggerProps({ value })}>
      {label}
      <span className={styles.Indicator} {...api.getIndicatorProps()}>
        <LuChevronDown />
      </span>
    </button>
  )
}

function Content(props: { api: menu.Api; children?: React.ReactNode }) {
  const { api } = props
  return (
    <Portal>
      <div className={styles.Positioner} {...api.getPositionerProps()}>
        <div className={styles.Content} {...api.getContentProps()}>
          <div {...api.getListProps()}>
            {props.children ??
              items.map((item) => (
                <div
                  key={item.value}
                  className={styles.Item}
                  {...api.getItemProps({ value: item.value })}
                >
                  {item.label}
                </div>
              ))}
          </div>
        </div>
      </div>
    </Portal>
  )
}

export function MenuSelection() {
  const [value, setValue] = useState("—")
  const api = useMenu({ onSelect: (details) => setValue(details.value) })
  return (
    <Stack align="center">
      <Trigger api={api} />
      <Content api={api} />
      <Log label="onSelect" value={value} />
    </Stack>
  )
}

export function MenuOpenChange() {
  const [state, setState] = useState("—")
  const api = useMenu({
    onOpenChange: (details) =>
      setState(`${details.open} (${details.reason ?? "—"})`),
  })
  return (
    <Stack align="center">
      <Trigger api={api} />
      <Content api={api} />
      <Log label="open" value={state} />
    </Stack>
  )
}

export function MenuControlled() {
  const [open, setOpen] = useState(false)
  const api = useMenu({
    open,
    onOpenChange: (details) => setOpen(details.open),
  })
  return (
    <Stack align="center">
      <Row>
        <Trigger api={api} />
        <Ghost onClick={() => setOpen((current) => !current)}>
          {open ? "Close" : "Open"} from outside
        </Ghost>
      </Row>
      <Content api={api} />
    </Stack>
  )
}

export function MenuKeyboardHighlight() {
  const api = useMenu({ highlightOnHover: false })
  return (
    <Stack align="center">
      <Trigger api={api} />
      <Content api={api} />
      <Log label="highlighted" value={api.highlightedValue ?? "—"} />
    </Stack>
  )
}

export function MenuVirtualFocus() {
  const api = useMenu({ virtualFocus: false })
  return (
    <Stack align="center">
      <Trigger api={api} />
      <Content api={api} />
      <Log label="highlighted" value={api.highlightedValue ?? "—"} />
    </Stack>
  )
}

export function MenuModal() {
  const api = useMenu({ modal: true })
  return (
    <Stack align="center">
      <Trigger api={api} />
      <Content api={api} />
      <Log label="modal" value="true" />
    </Stack>
  )
}

export function MenuGroups() {
  const api = useMenu()
  return (
    <Stack align="center">
      <Trigger api={api} label="Account" />
      <Content api={api}>
        <div
          className={styles.Item}
          {...api.getItemProps({ value: "profile" })}
        >
          Profile
        </div>
        <div
          className={styles.Item}
          {...api.getItemProps({ value: "settings" })}
        >
          Settings
        </div>
        <hr className={styles.Separator} {...api.getSeparatorProps()} />
        <div
          className={styles.GroupLabel}
          {...api.getItemGroupLabelProps({ htmlFor: "accounts" })}
        >
          Switch account
        </div>
        <div {...api.getItemGroupProps({ id: "accounts" })}>
          <div
            className={styles.Item}
            {...api.getItemProps({ value: "personal" })}
          >
            Personal
          </div>
          <div className={styles.Item} {...api.getItemProps({ value: "work" })}>
            Work
          </div>
        </div>
      </Content>
    </Stack>
  )
}

const sorts = [
  { label: "Newest", value: "newest" },
  { label: "Oldest", value: "oldest" },
]

const columns = [
  { label: "Name", value: "name" },
  { label: "Owner", value: "owner" },
  { label: "Updated", value: "updated" },
]

export function MenuOptions() {
  const [sort, setSort] = useState("newest")
  const [shown, setShown] = useState(["name", "updated"])
  const api = useMenu({ closeOnSelect: false })
  return (
    <Stack align="center">
      <Trigger api={api} label="View" />
      <Content api={api}>
        <div
          className={styles.GroupLabel}
          {...api.getItemGroupLabelProps({ htmlFor: "sort" })}
        >
          Sort
        </div>
        <div {...api.getItemGroupProps({ id: "sort" })}>
          {sorts.map((item) => {
            const option = {
              type: "radio" as const,
              name: "sort",
              value: item.value,
              checked: sort === item.value,
              onCheckedChange: () => setSort(item.value),
            }
            return (
              <div
                key={item.value}
                className={styles.Item}
                {...api.getOptionItemProps(option)}
              >
                <span className={styles.Slot}>
                  <span {...api.getItemIndicatorProps(option)}>
                    <span className={styles.Dot} />
                  </span>
                </span>
                <span {...api.getItemTextProps(option)}>{item.label}</span>
              </div>
            )
          })}
        </div>
        <hr className={styles.Separator} {...api.getSeparatorProps()} />
        <div
          className={styles.GroupLabel}
          {...api.getItemGroupLabelProps({ htmlFor: "columns" })}
        >
          Columns
        </div>
        <div {...api.getItemGroupProps({ id: "columns" })}>
          {columns.map((item) => {
            const option = {
              type: "checkbox" as const,
              value: item.value,
              checked: shown.includes(item.value),
              onCheckedChange: (checked: boolean) =>
                setShown((prev) =>
                  checked
                    ? [...prev, item.value]
                    : prev.filter((value) => value !== item.value),
                ),
            }
            return (
              <div
                key={item.value}
                className={styles.Item}
                {...api.getOptionItemProps(option)}
              >
                <span className={styles.Slot}>
                  <span {...api.getItemIndicatorProps(option)}>
                    <LuCheck />
                  </span>
                </span>
                <span {...api.getItemTextProps(option)}>{item.label}</span>
              </div>
            )
          })}
        </div>
      </Content>
    </Stack>
  )
}

const actions = [
  "Add label",
  "Assign to…",
  "Change status",
  "Copy link",
  "Duplicate",
  "Move to project",
  "Set due date",
  "Set priority",
]

export function MenuFilter() {
  const [query, setQuery] = useState("")
  const api = useMenu({
    popupType: "dialog",
    autoHighlight: true,
    onOpenChange(details) {
      if (!details.open) setQuery("")
    },
  })
  const matches = actions.filter((action) =>
    action.toLowerCase().includes(query.toLowerCase()),
  )
  return (
    <Stack align="center">
      <Trigger api={api} />
      <Portal>
        <div className={styles.Positioner} {...api.getPositionerProps()}>
          <div className={styles.Content} {...api.getContentProps()}>
            <input
              className={styles.Input}
              placeholder="Search actions…"
              {...mergeProps(api.getInputProps(), {
                value: query,
                onChange: (event: React.ChangeEvent<HTMLInputElement>) =>
                  setQuery(event.currentTarget.value),
              })}
            />
            <div {...api.getEmptyProps()}>
              {matches.length === 0 && (
                <div className={styles.Empty}>No actions found</div>
              )}
            </div>
            <div {...api.getListProps()}>
              {matches.map((action) => (
                <div
                  key={action}
                  className={styles.Item}
                  {...api.getItemProps({ value: action })}
                >
                  {action}
                </div>
              ))}
            </div>
          </div>
        </div>
      </Portal>
    </Stack>
  )
}

export function MenuLinks() {
  const api = useMenu()
  return (
    <Stack align="center">
      <Trigger api={api} label="Resources" />
      <Content api={api}>
        <a
          className={styles.Item}
          href="https://github.com/chakra-ui/zag"
          target="_blank"
          rel="noreferrer"
          {...api.getItemProps({ value: "github" })}
        >
          GitHub
        </a>
        {/* oxlint-disable-next-line nextjs/no-html-link-for-pages */}
        <a
          className={styles.Item}
          href="/guides/styling"
          {...api.getItemProps({ value: "styling" })}
        >
          Styling guide
        </a>
        {/* oxlint-disable-next-line nextjs/no-html-link-for-pages */}
        <a
          className={styles.Item}
          href="/components"
          {...api.getItemProps({ value: "components" })}
        >
          All components
        </a>
      </Content>
    </Stack>
  )
}

const triggerMenus: Record<string, string[]> = {
  file: ["New file", "Open…", "Save"],
  edit: ["Undo", "Redo", "Find"],
}

export function MenuMultipleTriggers() {
  const api = useMenu()
  const labels = triggerMenus[api.triggerValue ?? "file"]
  return (
    <Stack align="center">
      <Row>
        <Trigger api={api} label="File" value="file" />
        <Trigger api={api} label="Edit" value="edit" />
      </Row>
      <Content api={api}>
        {labels.map((label) => (
          <div
            key={label}
            className={styles.Item}
            {...api.getItemProps({ value: label })}
          >
            {label}
          </div>
        ))}
      </Content>
      <Log label="triggerValue" value={api.triggerValue ?? "—"} />
    </Stack>
  )
}

const manyItems = Array.from({ length: 1000 }, (_, index) => ({
  label: `Item ${index + 1}`,
  value: `item-${index + 1}`,
}))

const manyCollection = menu.collection({ items: manyItems })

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

export function MenuVirtualized() {
  const [value, setValue] = useState("—")
  const { virtualizer, ref } = useListVirtualizer(manyItems.length)
  const api = useMenu({
    collection: manyCollection,
    scrollToIndexFn(details) {
      virtualizer.scrollToIndex(details.index)
    },
    onSelect: (details) => setValue(details.value),
  })
  return (
    <Stack align="center">
      <Trigger api={api} label="1,000 items" />
      <Portal>
        <div className={styles.Positioner} {...api.getPositionerProps()}>
          <div className={styles.Content} {...api.getContentProps()}>
            <div
              className={styles.ScrollableList}
              ref={ref}
              {...mergeProps(virtualizer.getRootProps(), api.getListProps(), {
                tabIndex: -1,
              })}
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
                        api.getItemProps({ value: item.value }),
                      )}
                    >
                      {item.label}
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        </div>
      </Portal>
      <Log label="onSelect" value={value} />
    </Stack>
  )
}

export const menuExamples = {
  MenuSelection,
  MenuOpenChange,
  MenuControlled,
  MenuModal,
  MenuVirtualFocus,
  MenuKeyboardHighlight,
  MenuGroups,
  MenuOptions,
  MenuFilter,
  MenuLinks,
  MenuMultipleTriggers,
  MenuVirtualized,
}
