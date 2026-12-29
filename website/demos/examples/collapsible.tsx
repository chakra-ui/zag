import * as collapsible from "@zag-js/collapsible"
import { normalizeProps, useMachine } from "@zag-js/react"
import { useId, useState } from "react"
import {
  LuChevronDown,
  LuHouse,
  LuInbox,
  LuPanelLeft,
  LuSettings,
} from "react-icons/lu"
import styles from "../../styles/machines/collapsible.module.css"
import { Button, Log, Stack } from "./shared"

function useCollapsible(props: Partial<collapsible.Props> = {}) {
  const service = useMachine(collapsible.machine, { id: useId(), ...props })
  return collapsible.connect(service, normalizeProps)
}

interface ViewProps {
  api: collapsible.Api
  title?: string
  children?: React.ReactNode
}

function View(props: ViewProps) {
  const { api, title = "Release notes" } = props
  return (
    <div className={styles.Root} {...api.getRootProps()}>
      <button className={styles.Trigger} {...api.getTriggerProps()}>
        {title}
        <span className={styles.Indicator} {...api.getIndicatorProps()}>
          <LuChevronDown />
        </span>
      </button>
      <div className={styles.Content} {...api.getContentProps()}>
        <div className={styles.Body}>
          {props.children ?? (
            <p>
              Version 2.4 adds keyboard shortcuts for every action, a compact
              density setting and faster search across projects.
            </p>
          )}
        </div>
      </div>
    </div>
  )
}

export function CollapsibleDefaultOpen() {
  const api = useCollapsible({ defaultOpen: true })
  return <View api={api} />
}

export function CollapsibleControlled() {
  const [open, setOpen] = useState(false)
  const [reason, setReason] = useState("—")
  const api = useCollapsible({
    open,
    onOpenChange(details) {
      setOpen(details.open)
      setReason(details.reason ?? "—")
    },
  })
  return (
    <Stack>
      <View api={api} />
      <Button onClick={() => api.setOpen(!open)}>Toggle</Button>
      <Log label="reason" value={reason} />
    </Stack>
  )
}

export function CollapsibleDisabled() {
  const api = useCollapsible({ disabled: true })
  return <View api={api} />
}

export function CollapsibleExitComplete() {
  const [count, setCount] = useState(0)
  const api = useCollapsible({
    defaultOpen: true,
    onExitComplete: () => setCount((prev) => prev + 1),
  })
  return (
    <Stack>
      <View api={api} />
      <Log label="onExitComplete calls" value={count} />
    </Stack>
  )
}

export function CollapsibleNested() {
  const outer = useCollapsible({ defaultOpen: true })
  const inner = useCollapsible()
  return (
    <View api={outer}>
      <p>Version 2.4 adds keyboard shortcuts for every action.</p>
      <View api={inner} title="Breaking changes">
        <p>The compact density setting replaces the old small size.</p>
      </View>
    </View>
  )
}

export function CollapsibleHiddenUntilFound() {
  const api = useCollapsible({ hiddenUntilFound: true })
  return (
    <Stack>
      <View api={api}>
        <p>Also fixes the flickering tooltip on the pricing page.</p>
      </View>
      <p className={styles.Hint}>
        Press <kbd>⌘F</kbd> or <kbd>Ctrl F</kbd> and search for “flickering”
      </p>
    </Stack>
  )
}

export function CollapsiblePartial() {
  const api = useCollapsible({ collapsedHeight: "4.5rem" })
  return (
    <div className={styles.Root} {...api.getRootProps()}>
      <div className={styles.Content} {...api.getContentProps()}>
        <p className={styles.Excerpt}>
          Zag machines describe how a component behaves, not how it looks. Each
          one is a small state machine with typed props, so the same logic
          drives React, Solid, Svelte, Vue and Preact. You bring the markup and
          the styles; the machine handles focus, keyboard and ARIA.
        </p>
      </div>
      <button className={styles.Link} {...api.getTriggerProps()}>
        {api.open ? "Show less" : "Show more"}
      </button>
    </div>
  )
}

const links = [
  { label: "Home", icon: LuHouse },
  { label: "Inbox", icon: LuInbox },
  { label: "Settings", icon: LuSettings },
]

export function CollapsibleHorizontal() {
  const api = useCollapsible({ defaultOpen: true, collapsedWidth: "2rem" })
  return (
    <div className={styles.Sidebar} {...api.getRootProps()}>
      <button
        className={styles.SidebarTrigger}
        aria-label="Toggle sidebar"
        {...api.getTriggerProps()}
      >
        <LuPanelLeft />
      </button>
      <nav className={styles.SidebarContent} {...api.getContentProps()}>
        {links.map((link) => (
          <a
            key={link.label}
            href={`#${link.label.toLowerCase()}`}
            className={styles.SidebarLink}
          >
            <link.icon aria-hidden />
            <span>{link.label}</span>
          </a>
        ))}
      </nav>
    </div>
  )
}
