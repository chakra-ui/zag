import * as menu from "@zag-js/menu"
import * as menubar from "@zag-js/menubar"
import { normalizeProps, Portal, useMachine } from "@zag-js/react"
import { createContext, useContext, useEffect, useId, useState } from "react"
import { LuChevronRight } from "react-icons/lu"
import menuStyles from "../../styles/machines/menu.module.css"
import styles from "../../styles/machines/menubar.module.css"
import { Log, Stack } from "./shared"

type Entry = { label: string; shortcut?: string } | "separator"

export const menus: { label: string; items: Entry[] }[] = [
  {
    label: "File",
    items: [
      { label: "New Tab", shortcut: "⌘T" },
      { label: "New Window", shortcut: "⌘N" },
      "separator",
      { label: "Open…", shortcut: "⌘O" },
      { label: "Save", shortcut: "⌘S" },
      "separator",
      { label: "Print…", shortcut: "⌘P" },
    ],
  },
  {
    label: "Edit",
    items: [
      { label: "Undo", shortcut: "⌘Z" },
      { label: "Redo", shortcut: "⇧⌘Z" },
      "separator",
      { label: "Cut", shortcut: "⌘X" },
      { label: "Copy", shortcut: "⌘C" },
      { label: "Paste", shortcut: "⌘V" },
    ],
  },
  {
    label: "View",
    items: [
      { label: "Zoom In", shortcut: "⌘+" },
      { label: "Zoom Out", shortcut: "⌘−" },
      "separator",
      { label: "Full Screen", shortcut: "⌃⌘F" },
    ],
  },
]

export const MenubarContext = createContext<menu.MenubarContext | undefined>(
  undefined,
)
const SelectContext = createContext<(value: string) => void>(() => {})

type Placement = "bottom-start" | "right-start"

export function MenuContent(props: {
  api: menu.Api
  children: React.ReactNode
}) {
  const { api } = props
  return (
    <Portal>
      <div className={menuStyles.Positioner} {...api.getPositionerProps()}>
        <div
          className={`${menuStyles.Content} ${styles.Content}`}
          {...api.getContentProps()}
        >
          <ul {...api.getListProps()}>{props.children}</ul>
        </div>
      </div>
    </Portal>
  )
}

export function MenuItems(props: { api: menu.Api; items: Entry[] }) {
  const { api } = props
  return props.items.map((item, index) =>
    item === "separator" ? (
      <li
        key={index}
        className={menuStyles.Separator}
        {...api.getSeparatorProps()}
      />
    ) : (
      <li
        key={item.label}
        className={menuStyles.Item}
        {...api.getItemProps({ value: item.label })}
      >
        {item.label}
        {item.shortcut && (
          <kbd className={menuStyles.Shortcut}>{item.shortcut}</kbd>
        )}
      </li>
    ),
  )
}

function useBarMenu(placement: Placement) {
  const menubarContext = useContext(MenubarContext)
  const onSelect = useContext(SelectContext)
  const service = useMachine(menu.machine, {
    id: useId(),
    menubar: menubarContext,
    positioning: { placement },
    onSelect: (details) => onSelect(details.value),
  })
  return [service, menu.connect(service, normalizeProps)] as const
}

function Menu(props: { label: string; items: Entry[]; placement: Placement }) {
  const [, api] = useBarMenu(props.placement)
  return (
    <>
      <button className={styles.Trigger} {...api.getTriggerProps()}>
        {props.label}
      </button>
      <MenuContent api={api}>
        <MenuItems api={api} items={props.items} />
      </MenuContent>
    </>
  )
}

function EditMenu(props: { placement: Placement }) {
  const [service, api] = useBarMenu(props.placement)
  const onSelect = useContext(SelectContext)
  const subService = useMachine(menu.machine, {
    id: useId(),
    onSelect: (details) => onSelect(details.value),
  })
  const sub = menu.connect(subService, normalizeProps)

  useEffect(() => {
    api.setChild(subService)
    sub.setParent(service)
  }, [])

  return (
    <>
      <button className={styles.Trigger} {...api.getTriggerProps()}>
        Edit
      </button>
      <MenuContent api={api}>
        <MenuItems api={api} items={menus[1].items.slice(0, 3)} />
        <li
          className={menuStyles.TriggerItem}
          {...api.getTriggerItemProps(sub)}
        >
          Find
          <LuChevronRight className={menuStyles.Chevron} />
        </li>
      </MenuContent>
      <MenuContent api={sub}>
        <MenuItems
          api={sub}
          items={[
            { label: "Find…", shortcut: "⌘F" },
            { label: "Find Next", shortcut: "⌘G" },
            { label: "Replace…", shortcut: "⌥⌘F" },
          ]}
        />
      </MenuContent>
    </>
  )
}

interface BarProps extends Partial<menubar.Props> {
  nested?: boolean
}

function Bar(props: BarProps) {
  const { nested, ...rest } = props
  const [value, setValue] = useState("—")
  const service = useMachine(menubar.machine, { id: useId(), ...rest })
  const api = menubar.connect(service, normalizeProps)
  const placement =
    api.orientation === "vertical" ? "right-start" : "bottom-start"

  return (
    <Stack>
      <SelectContext.Provider value={setValue}>
        <MenubarContext.Provider value={api.getMenuContext()}>
          <div className={styles.Root} {...api.getRootProps()}>
            {menus.map((item) =>
              nested && item.label === "Edit" ? (
                <EditMenu key={item.label} placement={placement} />
              ) : (
                <Menu
                  key={item.label}
                  label={item.label}
                  items={item.items}
                  placement={placement}
                />
              ),
            )}
          </div>
        </MenubarContext.Provider>
      </SelectContext.Provider>
      <Log label="onSelect" value={value} />
    </Stack>
  )
}

export function MenubarNested() {
  return <Bar nested />
}

export function MenubarVertical() {
  return <Bar orientation="vertical" />
}

export function MenubarDisabled() {
  return <Bar disabled />
}

export function MenubarNoLoop() {
  return <Bar loopFocus={false} />
}
