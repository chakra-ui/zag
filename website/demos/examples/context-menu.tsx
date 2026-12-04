import * as menu from "@zag-js/menu"
import { normalizeProps, Portal, useMachine } from "@zag-js/react"
import { useEffect, useId, useState } from "react"
import {
  LuCheck,
  LuChevronRight,
  LuFileText,
  LuFolder,
  LuMouse,
} from "react-icons/lu"
import styles from "../../styles/machines/context-menu.module.css"
import { Ghost, Log, Stack } from "./shared"

const items = [
  { label: "Cut", value: "cut" },
  { label: "Copy", value: "copy" },
  { label: "Paste", value: "paste" },
  { label: "Delete", value: "delete" },
]

function useContextMenu(props: Partial<menu.Props> = {}) {
  const service = useMachine(menu.machine, { id: useId(), ...props })
  return menu.connect(service, normalizeProps)
}

function Area(props: { api: menu.Api }) {
  return (
    <div
      className={styles.Area}
      tabIndex={0}
      {...props.api.getContextTriggerProps()}
    >
      <LuMouse />
      Right-click or long-press here
    </div>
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

export function ContextMenuControlled() {
  const [open, setOpen] = useState(false)
  const api = useContextMenu({
    open,
    onOpenChange: (details) => setOpen(details.open),
  })
  return (
    <Stack align="center">
      <Area api={api} />
      <Content api={api} />
      <Ghost onClick={() => setOpen(false)} disabled={!open}>
        Close from outside
      </Ghost>
      <Log label="open" value={String(open)} />
    </Stack>
  )
}

export function ContextMenuSelection() {
  const [value, setValue] = useState("—")
  const api = useContextMenu({
    onSelect: (details) => setValue(details.value),
  })
  return (
    <Stack align="center">
      <Area api={api} />
      <Content api={api} />
      <Log label="onSelect" value={value} />
    </Stack>
  )
}

const files = [
  { name: "Projects", value: "projects", folder: true },
  { name: "report.pdf", value: "report", folder: false },
  { name: "notes.txt", value: "notes", folder: false },
]

export function ContextMenuMultipleTriggers() {
  const [action, setAction] = useState("—")
  const api = useContextMenu({
    onSelect(details) {
      const file = files.find((file) => file.value === api.triggerValue)
      setAction(`${details.value} ${file?.name}`)
    },
  })
  return (
    <Stack align="center">
      <div className={styles.Hint}>
        <LuMouse />
        Right-click or long-press a file
      </div>
      <div className={styles.Files}>
        {files.map((file) => (
          <div
            key={file.value}
            className={styles.File}
            tabIndex={0}
            {...api.getContextTriggerProps({ value: file.value })}
          >
            {file.folder ? <LuFolder /> : <LuFileText />}
            {file.name}
          </div>
        ))}
      </div>
      <Content api={api}>
        {["Open", "Rename", "Duplicate", "Delete"].map((label) => (
          <div
            key={label}
            className={styles.Item}
            {...api.getItemProps({ value: label.toLowerCase() })}
          >
            {label}
          </div>
        ))}
      </Content>
      <Log label="onSelect" value={action} />
    </Stack>
  )
}

const zooms = ["50%", "100%", "200%"]

export function ContextMenuOptions() {
  const [grid, setGrid] = useState(true)
  const [rulers, setRulers] = useState(false)
  const [zoom, setZoom] = useState("100%")
  const api = useContextMenu({ closeOnSelect: false })

  const checkboxes = [
    { label: "Show grid", value: "grid", checked: grid, set: setGrid },
    { label: "Show rulers", value: "rulers", checked: rulers, set: setRulers },
  ]

  return (
    <Stack align="center">
      <Area api={api} />
      <Content api={api}>
        {checkboxes.map((item) => {
          const option = {
            type: "checkbox" as const,
            value: item.value,
            checked: item.checked,
            onCheckedChange: item.set,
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
        <hr className={styles.Separator} {...api.getSeparatorProps()} />
        <div
          className={styles.GroupLabel}
          {...api.getItemGroupLabelProps({ htmlFor: "zoom" })}
        >
          Zoom
        </div>
        <div {...api.getItemGroupProps({ id: "zoom" })}>
          {zooms.map((value) => {
            const option = {
              type: "radio" as const,
              name: "zoom",
              value,
              checked: zoom === value,
              onCheckedChange: () => setZoom(value),
            }
            return (
              <div
                key={value}
                className={styles.Item}
                {...api.getOptionItemProps(option)}
              >
                <span className={styles.Slot}>
                  <span {...api.getItemIndicatorProps(option)}>
                    <span className={styles.Dot} />
                  </span>
                </span>
                <span {...api.getItemTextProps(option)}>{value}</span>
              </div>
            )
          })}
        </div>
      </Content>
    </Stack>
  )
}

export function ContextMenuNested() {
  const rootService = useMachine(menu.machine, { id: useId() })
  const root = menu.connect(rootService, normalizeProps)

  const shareService = useMachine(menu.machine, { id: useId() })
  const share = menu.connect(shareService, normalizeProps)

  useEffect(() => {
    root.setChild(shareService)
    share.setParent(rootService)
  }, [])

  return (
    <Stack align="center">
      <Area api={root} />
      <Content api={root}>
        <div className={styles.Item} {...root.getItemProps({ value: "copy" })}>
          Copy
        </div>
        <div className={styles.Item} {...root.getItemProps({ value: "paste" })}>
          Paste
        </div>
        <div className={styles.Item} {...root.getTriggerItemProps(share)}>
          Share
          <LuChevronRight className={styles.Chevron} />
        </div>
      </Content>
      <Content api={share}>
        {["Copy link", "Email", "Messages"].map((label) => (
          <div
            key={label}
            className={styles.Item}
            {...share.getItemProps({ value: label.toLowerCase() })}
          >
            {label}
          </div>
        ))}
      </Content>
    </Stack>
  )
}
