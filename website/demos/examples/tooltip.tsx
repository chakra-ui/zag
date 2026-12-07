import { mergeProps, normalizeProps, Portal, useMachine } from "@zag-js/react"
import * as tooltip from "@zag-js/tooltip"
import { useId, useState } from "react"
import type { IconType } from "react-icons"
import { LuBold, LuItalic, LuUnderline } from "react-icons/lu"
import styles from "../../styles/machines/tooltip.module.css"
import { Button, Controls, Log, Logs, Row, Stack, show } from "./shared"

/* -----------------------------------------------------------------------------
 * Shared parts
 * -----------------------------------------------------------------------------*/

interface Item {
  value: string
  label: string
  icon: IconType
}

const formatItems: Item[] = [
  { value: "bold", label: "Bold", icon: LuBold },
  { value: "italic", label: "Italic", icon: LuItalic },
  { value: "underline", label: "Underline", icon: LuUnderline },
]

const labels: Record<string, string> = {
  bold: "Bold",
  italic: "Italic",
  underline: "Underline",
}

function useTooltip(props: Partial<tooltip.Props> = {}) {
  const service = useMachine(tooltip.machine, { id: useId(), ...props })
  return tooltip.connect(service, normalizeProps)
}

function Trigger(props: { api: tooltip.Api; children?: React.ReactNode }) {
  return (
    <button className={styles.Trigger} {...props.api.getTriggerProps()}>
      {props.children ?? "Hover me"}
    </button>
  )
}

function IconTrigger(props: { api: tooltip.Api; item: Item; value?: string }) {
  const { api, item, value } = props
  return (
    <button
      className={styles.Trigger}
      data-icon=""
      aria-label={item.label}
      {...api.getTriggerProps({ value })}
    >
      <item.icon />
    </button>
  )
}

function Content(props: { api: tooltip.Api; children: React.ReactNode }) {
  const { api } = props
  if (!api.open) return null
  return (
    <Portal>
      <div className={styles.Positioner} {...api.getPositionerProps()}>
        <div className={styles.Content} {...api.getContentProps()}>
          <div className={styles.Arrow} {...api.getArrowProps()}>
            <div className={styles.ArrowTip} {...api.getArrowTipProps()} />
          </div>
          {props.children}
        </div>
      </div>
    </Portal>
  )
}

/** An icon button with its own tooltip */
function IconTooltip(props: { item: Item } & Partial<tooltip.Props>) {
  const { item, ...rest } = props
  const api = useTooltip(rest)
  return (
    <>
      <IconTrigger api={api} item={item} />
      <Content api={api}>{item.label}</Content>
    </>
  )
}

/* -----------------------------------------------------------------------------
 * Demos
 * -----------------------------------------------------------------------------*/

export function TooltipControlled() {
  const [open, setOpen] = useState(false)
  const api = useTooltip({
    open,
    onOpenChange: (details) => setOpen(details.open),
    // Above the trigger, so it doesn't cover the button below
    positioning: { placement: "top" },
  })
  return (
    <Stack align="center">
      <Trigger api={api} />
      <Content api={api}>Copy to clipboard</Content>
      <Log label="open" value={String(open)} />
      <Controls>
        <Button onClick={() => setOpen(!open)}>
          {open ? "Close" : "Open"}
        </Button>
      </Controls>
    </Stack>
  )
}

export function TooltipOpenChange() {
  const [details, setDetails] = useState<tooltip.OpenChangeDetails>()
  const api = useTooltip({ onOpenChange: setDetails })
  return (
    <Stack>
      <Trigger api={api} />
      <Content api={api}>Copy to clipboard</Content>
      <Logs>
        <Log label="open" value={show(details?.open)} />
        <Log label="reason" value={show(details?.reason)} />
      </Logs>
    </Stack>
  )
}

export function TooltipDelays() {
  return (
    <Row>
      {formatItems.map((item) => (
        <IconTooltip
          key={item.value}
          item={item}
          openDelay={1000}
          closeDelay={300}
        />
      ))}
    </Row>
  )
}

export function TooltipCloseBehavior() {
  const [copied, setCopied] = useState(false)
  const api = useTooltip({
    closeOnClick: false,
    onOpenChange(details) {
      if (!details.open) setCopied(false)
    },
  })
  return (
    <>
      <button
        className={styles.Trigger}
        {...mergeProps(api.getTriggerProps(), {
          onClick: () => setCopied(true),
        })}
      >
        Copy link
      </button>
      <Content api={api}>{copied ? "Copied" : "Copy to clipboard"}</Content>
    </>
  )
}

export function TooltipInteractive() {
  const api = useTooltip()
  return (
    <>
      <Trigger api={api}>Shortcuts</Trigger>
      <Content api={api}>
        Press ⌘K to search.{" "}
        <a href="#interactive-content" onClick={(e) => e.preventDefault()}>
          See all shortcuts
        </a>
      </Content>
    </>
  )
}

export function TooltipDisabled() {
  const [disabled, setDisabled] = useState(true)
  const api = useTooltip({ disabled, positioning: { placement: "top" } })
  return (
    <Stack align="center">
      <Trigger api={api} />
      <Content api={api}>Copy to clipboard</Content>
      <Log label="disabled" value={String(disabled)} />
      <Controls>
        <Button onClick={() => setDisabled(!disabled)}>
          {disabled ? "Enable" : "Disable"}
        </Button>
      </Controls>
    </Stack>
  )
}

const sides = ["top", "right", "bottom", "left"] as const

const capitalize = (value: string) => value[0].toUpperCase() + value.slice(1)

function PlacementTooltip(props: { placement: tooltip.Placement }) {
  const api = useTooltip({ positioning: { placement: props.placement } })
  return (
    <>
      <Trigger api={api}>{capitalize(props.placement)}</Trigger>
      <Content api={api}>placement: "{props.placement}"</Content>
    </>
  )
}

export function TooltipPlacement() {
  return (
    <Row>
      {sides.map((side) => (
        <PlacementTooltip key={side} placement={side} />
      ))}
    </Row>
  )
}

export function TooltipMultipleTriggers() {
  const [value, setValue] = useState<string | null>(null)
  const api = useTooltip({
    onTriggerValueChange: (details) => setValue(details.value),
  })
  return (
    <Stack>
      <Row>
        {formatItems.map((item) => (
          <IconTrigger
            key={item.value}
            api={api}
            item={item}
            value={item.value}
          />
        ))}
      </Row>
      <Content api={api}>{labels[api.triggerValue ?? ""]}</Content>
      <Log label="triggerValue" value={show(value)} />
    </Stack>
  )
}

export function TooltipAnimated() {
  const api = useTooltip()
  return (
    <>
      <Row>
        {formatItems.map((item) => (
          <IconTrigger
            key={item.value}
            api={api}
            item={item}
            value={item.value}
          />
        ))}
      </Row>
      <Portal>
        <div
          className={styles.AnimatedPositioner}
          {...api.getPositionerProps()}
        >
          <div className={styles.Arrow} {...api.getArrowProps()}>
            <div className={styles.ArrowTip} {...api.getArrowTipProps()} />
          </div>
          <div className={styles.Viewport} {...api.getViewportProps()}>
            {api.getContentValues().map((value) => (
              <div
                key={value}
                className={styles.Slide}
                {...api.getContentProps({ value })}
              >
                {labels[value]}
              </div>
            ))}
          </div>
        </div>
      </Portal>
    </>
  )
}

export const tooltipExamples = {
  TooltipControlled,
  TooltipOpenChange,
  TooltipDelays,
  TooltipCloseBehavior,
  TooltipInteractive,
  TooltipDisabled,
  TooltipPlacement,
  TooltipMultipleTriggers,
  TooltipAnimated,
}
