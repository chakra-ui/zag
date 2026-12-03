import * as avatar from "@zag-js/avatar"
import * as menu from "@zag-js/menu"
import * as presence from "@zag-js/presence"
import { normalizeProps, Portal, useMachine } from "@zag-js/react"
import * as tooltip from "@zag-js/tooltip"
import { useId, useState } from "react"
import styles from "../../styles/machines/avatar.module.css"
import menuStyles from "../../styles/machines/menu.module.css"
import { Button, Log, Row, Stack } from "./shared"

const sources = {
  maya: "https://randomuser.me/api/portraits/women/44.jpg",
  liam: "https://randomuser.me/api/portraits/men/46.jpg",
  noah: "https://randomuser.me/api/portraits/men/75.jpg",
  broken: "data:image/png;base64,broken",
}

function Avatar(props: {
  src: string
  name: string
  size?: "sm"
  onStatusChange?: avatar.Props["onStatusChange"]
}) {
  const service = useMachine(avatar.machine, {
    id: useId(),
    onStatusChange: props.onStatusChange,
  })
  const api = avatar.connect(service, normalizeProps)
  const initials = props.name
    .split(" ")
    .map((part) => part[0])
    .join("")
  return (
    <div className={styles.Root} data-size={props.size} {...api.getRootProps()}>
      <span className={styles.Fallback} {...api.getFallbackProps()}>
        {initials}
      </span>
      <img
        alt={props.name}
        className={styles.Image}
        referrerPolicy="no-referrer"
        src={props.src}
        {...api.getImageProps()}
      />
    </div>
  )
}

export function AvatarStatus() {
  const [status, setStatus] = useState("loading")
  const [src, setSrc] = useState(sources.maya)
  return (
    <Stack align="center">
      <Avatar
        src={src}
        name="Maya Chen"
        onStatusChange={(details) => setStatus(details.status)}
      />
      <Row>
        <Button
          aria-pressed={src === sources.maya}
          onClick={() => setSrc(sources.maya)}
        >
          Image
        </Button>
        <Button
          aria-pressed={src === sources.liam}
          onClick={() => setSrc(sources.liam)}
        >
          Another image
        </Button>
        <Button
          aria-pressed={src === sources.broken}
          onClick={() => setSrc(sources.broken)}
        >
          Broken image
        </Button>
      </Row>
      <Log label="status" value={status} />
    </Stack>
  )
}

const team = [
  { name: "Maya Chen", src: sources.maya },
  { name: "Liam Novak", src: sources.liam },
  { name: "Noah Diaz", src: sources.noah },
  { name: "Priya Shah", src: sources.broken },
]

// keeps the previous name mounted while it slides out
function Presence(props: React.ComponentProps<"div">) {
  const { hidden, ...rest } = props
  const present = !hidden
  const service = useMachine(presence.machine, { present })
  const api = presence.connect(service, normalizeProps)
  return (
    <div
      {...rest}
      ref={api.setNode}
      hidden={!api.present}
      data-state={api.skip ? undefined : present ? "open" : "closed"}
    />
  )
}

export function AvatarStack() {
  const service = useMachine(tooltip.machine, {
    id: useId(),
    openDelay: 200,
    closeDelay: 100,
  })
  const api = tooltip.connect(service, normalizeProps)
  return (
    <>
      <div className={styles.Group}>
        {team.map((member) => (
          <button
            key={member.name}
            className={styles.Trigger}
            aria-label={member.name}
            {...api.getTriggerProps({ value: member.name })}
          >
            <Avatar src={member.src} name={member.name} size="sm" />
          </button>
        ))}
      </div>
      <Portal>
        <div className={styles.TooltipPositioner} {...api.getPositionerProps()}>
          <div className={styles.TooltipViewport} {...api.getViewportProps()}>
            {team.map((member) => (
              <Presence
                key={member.name}
                className={styles.TooltipContent}
                {...api.getContentProps({ value: member.name })}
              >
                {member.name}
              </Presence>
            ))}
          </div>
        </div>
      </Portal>
    </>
  )
}

const accountItems = [
  { label: "Profile", value: "profile" },
  { label: "Settings", value: "settings" },
  { label: "Sign out", value: "sign-out" },
]

export function AvatarMenu() {
  const service = useMachine(menu.machine, {
    id: useId(),
    positioning: { placement: "bottom-end" },
  })
  const api = menu.connect(service, normalizeProps)
  return (
    <>
      <button
        className={styles.Trigger}
        aria-label="Account"
        {...api.getTriggerProps()}
      >
        <Avatar src={sources.maya} name="Maya Chen" size="sm" />
      </button>
      <Portal>
        <div className={menuStyles.Positioner} {...api.getPositionerProps()}>
          <div className={menuStyles.Content} {...api.getContentProps()}>
            <div {...api.getListProps()}>
              {accountItems.map((item) => (
                <div
                  key={item.value}
                  className={menuStyles.Item}
                  {...api.getItemProps({ value: item.value })}
                >
                  {item.label}
                </div>
              ))}
            </div>
          </div>
        </div>
      </Portal>
    </>
  )
}

export const avatarExamples = {
  AvatarStatus,
  AvatarStack,
  AvatarMenu,
}
