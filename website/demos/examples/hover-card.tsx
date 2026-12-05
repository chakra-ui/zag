import * as hoverCard from "@zag-js/hover-card"
import { normalizeProps, Portal, useMachine } from "@zag-js/react"
import { useId, useState } from "react"
import { Presence } from "../../components/docs/presence"
import styles from "../../styles/machines/hover-card.module.css"
import { Ghost, Log, Row, Stack, show } from "./shared"

interface User {
  id: string
  name: string
  handle: string
  initials: string
  bio: string
}

const users: User[] = [
  {
    id: "ada",
    name: "Ada Okafor",
    handle: "@ada",
    initials: "AO",
    bio: "Design engineer. Writes about state machines and motion.",
  },
  {
    id: "lin",
    name: "Lin Park",
    handle: "@linpark",
    initials: "LP",
    bio: "Builds accessible forms and date pickers.",
  },
  {
    id: "sam",
    name: "Sam Rivera",
    handle: "@samr",
    initials: "SR",
    bio: "Maintains the Vue and Svelte adapters.",
  },
]

function useHoverCard(props: Partial<hoverCard.Props> = {}) {
  const service = useMachine(hoverCard.machine, { id: useId(), ...props })
  return hoverCard.connect(service, normalizeProps)
}

function Trigger(props: {
  api: hoverCard.Api
  user?: User
  children?: React.ReactNode
}) {
  const user = props.user ?? users[0]
  return (
    <a
      href="#hover-card"
      className={styles.Trigger}
      onClick={(event) => event.preventDefault()}
      {...props.api.getTriggerProps({
        value: props.user ? user.id : undefined,
      })}
    >
      {props.children ?? user.handle}
    </a>
  )
}

function Card(props: { api: hoverCard.Api; user?: User }) {
  const { api } = props
  const user = props.user ?? users[0]
  if (!api.open) return null
  return (
    <Portal>
      <div className={styles.Positioner} {...api.getPositionerProps()}>
        <div className={styles.Content} {...api.getContentProps()}>
          <div className={styles.Arrow} {...api.getArrowProps()}>
            <div className={styles.ArrowTip} {...api.getArrowTipProps()} />
          </div>
          <div className={styles.Profile}>
            <div className={styles.Identity}>
              <span className={styles.Avatar}>{user.initials}</span>
              <div className={styles.Name}>
                <strong>{user.name}</strong>
                <span>{user.handle}</span>
              </div>
            </div>
            <p className={styles.Bio}>{user.bio}</p>
          </div>
        </div>
      </div>
    </Portal>
  )
}

function Sentence(props: { api: hoverCard.Api }) {
  return (
    <p className={styles.Text}>
      Written by <Trigger api={props.api} /> for the docs.
    </p>
  )
}

export function HoverCardDelays() {
  const api = useHoverCard({ openDelay: 300, closeDelay: 150 })
  return (
    <Stack align="center">
      <Sentence api={api} />
      <Card api={api} />
    </Stack>
  )
}

export function HoverCardPositioning() {
  const api = useHoverCard({
    positioning: {
      placement: "bottom-start",
      offset: { mainAxis: 8, crossAxis: 4 },
    },
  })
  return (
    <Stack align="center">
      <Sentence api={api} />
      <Card api={api} />
    </Stack>
  )
}

export function HoverCardControlled() {
  const [open, setOpen] = useState(false)
  const api = useHoverCard({
    open,
    onOpenChange: (details) => setOpen(details.open),
  })
  return (
    <Stack align="center">
      <Row>
        <Sentence api={api} />
        <Ghost onClick={() => setOpen((current) => !current)}>
          {open ? "Close" : "Open"}
        </Ghost>
      </Row>
      <Card api={api} />
    </Stack>
  )
}

export function HoverCardOpenChange() {
  const [details, setDetails] = useState<hoverCard.OpenChangeDetails | null>(
    null,
  )
  const api = useHoverCard({ onOpenChange: setDetails })
  return (
    <Stack align="center">
      <Sentence api={api} />
      <Card api={api} />
      <Log
        label="onOpenChange"
        value={details ? `${details.open} · ${details.reason ?? "—"}` : "—"}
      />
    </Stack>
  )
}

export function HoverCardMultipleTriggers() {
  const [activeUser, setActiveUser] = useState(users[0])
  const api = useHoverCard({
    onTriggerValueChange({ value }) {
      setActiveUser(users.find((user) => user.id === value) ?? users[0])
    },
  })
  return (
    <Stack align="center">
      <p className={styles.Text}>
        Reviewed by <Trigger api={api} user={users[0]} />,{" "}
        <Trigger api={api} user={users[1]} /> and{" "}
        <Trigger api={api} user={users[2]} />.
      </p>
      <Card api={api} user={activeUser} />
      <Log label="triggerValue" value={show(api.triggerValue)} />
    </Stack>
  )
}

export function HoverCardAnimated() {
  const api = useHoverCard()
  return (
    <Stack align="center">
      <p className={styles.Text}>
        Reviewed by <Trigger api={api} user={users[0]} />,{" "}
        <Trigger api={api} user={users[1]} /> and{" "}
        <Trigger api={api} user={users[2]} />.
      </p>
      <Portal>
        <div
          className={styles.AnimatedPositioner}
          {...api.getPositionerProps()}
        >
          <Presence className={styles.AnimatedArrow} {...api.getArrowProps()}>
            <div className={styles.ArrowTip} {...api.getArrowTipProps()} />
          </Presence>
          <Presence className={styles.Viewport} {...api.getViewportProps()}>
            {api.getContentValues().map((value) => {
              const user = users.find((user) => user.id === value)!
              return (
                <Presence
                  key={value}
                  className={styles.Slide}
                  {...api.getContentProps({ value })}
                >
                  <div className={styles.Profile}>
                    <div className={styles.Identity}>
                      <span className={styles.Avatar}>{user.initials}</span>
                      <div className={styles.Name}>
                        <strong>{user.name}</strong>
                        <span>{user.handle}</span>
                      </div>
                    </div>
                    <p className={styles.Bio}>{user.bio}</p>
                  </div>
                </Presence>
              )
            })}
          </Presence>
        </div>
      </Portal>
    </Stack>
  )
}

export function HoverCardInline() {
  const api = useHoverCard()
  return (
    <Stack align="center">
      <p className={styles.Text} data-align="start">
        Every machine is a plain object you can test without a browser.{" "}
        <Trigger api={api}>
          The same machine runs in React, Vue, Solid, Svelte and Preact
        </Trigger>
        , so a fix lands everywhere at once.
      </p>
      <Card api={api} />
    </Stack>
  )
}

export function HoverCardDisabled() {
  const api = useHoverCard({ disabled: true })
  return (
    <Stack align="center">
      <Sentence api={api} />
      <Card api={api} />
      <Log label="open" value={String(api.open)} />
    </Stack>
  )
}
