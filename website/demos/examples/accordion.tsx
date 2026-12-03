import * as accordion from "@zag-js/accordion"
import { normalizeProps, useMachine } from "@zag-js/react"
import { useId, useState } from "react"
import { LuChevronDown } from "react-icons/lu"
import styles from "../../styles/machines/accordion.module.css"
import { Ghost, Log, Row, Stack, show } from "./shared"

const items = [
  {
    value: "shipping",
    label: "Shipping",
    title: "How long does shipping take?",
    content:
      "Orders leave our warehouse within two business days. Standard delivery takes 3 to 5 days after that.",
  },
  {
    value: "returns",
    label: "Returns",
    title: "Can I return an item?",
    content:
      "Return any unused item within 30 days for a full refund. The return label is free.",
  },
  {
    value: "warranty",
    label: "Warranty",
    title: "What does the warranty cover?",
    content:
      "Every product has a two year warranty against defects in materials and workmanship.",
  },
]

function useAccordion(props: Partial<accordion.Props> = {}) {
  const service = useMachine(accordion.machine, { id: useId(), ...props })
  return accordion.connect(service, normalizeProps)
}

interface ViewProps {
  api: accordion.Api
  disabled?: string
  content?: Record<string, string>
  /** Replaces the chevron */
  indicator?: (state: accordion.ItemState) => React.ReactNode
}

function View(props: ViewProps) {
  const { api } = props
  return (
    <div className={styles.Root} {...api.getRootProps()}>
      {items.map((item) => {
        const itemProps = {
          value: item.value,
          disabled: props.disabled === item.value,
        }
        return (
          <div
            key={item.value}
            className={styles.Item}
            {...api.getItemProps(itemProps)}
          >
            <h3 {...api.getItemHeaderProps(itemProps)}>
              <button
                className={styles.ItemTrigger}
                {...api.getItemTriggerProps(itemProps)}
              >
                {item.title}
                <span
                  className={styles.ItemIndicator}
                  {...api.getItemIndicatorProps(itemProps)}
                >
                  {props.indicator?.(api.getItemState(itemProps)) ?? (
                    <LuChevronDown />
                  )}
                </span>
              </button>
            </h3>
            <div
              className={styles.ItemContent}
              {...api.getItemContentProps(itemProps)}
            >
              {props.content?.[item.value] ?? item.content}
            </div>
          </div>
        )
      })}
    </div>
  )
}

export function AccordionMultiple() {
  const api = useAccordion({ multiple: true })
  return <View api={api} />
}

export function AccordionControlled() {
  const [value, setValue] = useState(["shipping"])
  const api = useAccordion({
    multiple: true,
    value,
    onValueChange: (details) => setValue(details.value),
  })
  return (
    <Stack>
      <Row>
        <Ghost onClick={() => setValue(items.map((item) => item.value))}>
          Expand all
        </Ghost>
        <Ghost onClick={() => setValue([])}>Collapse all</Ghost>
      </Row>
      <View api={api} />
      <Log label="value" value={show(value)} />
    </Stack>
  )
}

export function AccordionKeepOpen() {
  const api = useAccordion({ collapsible: false, defaultValue: ["shipping"] })
  return <View api={api} />
}

export function AccordionValueChange() {
  const [value, setValue] = useState<string[]>([])
  const api = useAccordion({
    onValueChange: (details) => setValue(details.value),
  })
  return (
    <Stack>
      <View api={api} />
      <Log label="onValueChange" value={show(value)} />
    </Stack>
  )
}

export function AccordionFocusChange() {
  const [value, setValue] = useState<string | null>(null)
  const api = useAccordion({
    onFocusChange: (details) => setValue(details.value),
  })
  return (
    <Stack>
      <View api={api} />
      <Log label="focused" value={show(value)} />
    </Stack>
  )
}

export function AccordionDisabled() {
  const api = useAccordion({ defaultValue: ["shipping"] })
  return <View api={api} disabled="returns" />
}

const searchable = {
  shipping: "Parcels leave the depot by courier within two days.",
  returns: "Pack the item with its original label and drop it at any locker.",
  warranty: "Cover includes the motor, the battery and the charging dock.",
}

export function AccordionHiddenUntilFound() {
  const [value, setValue] = useState<string[]>([])
  const api = useAccordion({
    hiddenUntilFound: true,
    onValueChange: (details) => setValue(details.value),
  })
  return (
    <Stack>
      <View api={api} content={searchable} />
      <Log
        label="find-in-page"
        value={`search "locker" · open ${show(value)}`}
      />
    </Stack>
  )
}

export function AccordionItemState() {
  const api = useAccordion({ defaultValue: ["shipping"] })
  return (
    <View
      api={api}
      indicator={(state) => (
        <span className={styles.ItemHint}>
          {state.expanded ? "Hide" : "Show"}
        </span>
      )}
    />
  )
}

export function AccordionSetValue() {
  const [reason, setReason] = useState<string>()
  const api = useAccordion({
    onValueChange: (details) => setReason(details.reason),
  })
  return (
    <Stack>
      <Row>
        {items.map((item) => (
          <Ghost key={item.value} onClick={() => api.setValue([item.value])}>
            Open {item.label.toLowerCase()}
          </Ghost>
        ))}
      </Row>
      <View api={api} />
      <Log label="reason" value={show(reason)} />
    </Stack>
  )
}

const sections = [
  {
    value: "account",
    title: "Account",
    items: [
      {
        value: "email",
        title: "Change your email",
        content:
          "Open Settings, then Account, and enter the new address. We send a link to confirm it.",
      },
      {
        value: "password",
        title: "Reset your password",
        content:
          "Use Forgot password on the sign-in page. The reset link works for one hour.",
      },
    ],
  },
  {
    value: "billing",
    title: "Billing",
    items: [
      {
        value: "invoices",
        title: "Download invoices",
        content: "Every invoice is in Billing, under History, as a PDF.",
      },
      {
        value: "card",
        title: "Update your card",
        content:
          "Add the new card first, then remove the old one. Your plan isn't interrupted.",
      },
    ],
  },
]

function NestedSection(props: { items: (typeof sections)[number]["items"] }) {
  const api = useAccordion()
  return (
    <div className={styles.Root} {...api.getRootProps()}>
      {props.items.map((item) => (
        <div
          key={item.value}
          className={styles.Item}
          {...api.getItemProps({ value: item.value })}
        >
          <h4 {...api.getItemHeaderProps({ value: item.value })}>
            <button
              className={styles.ItemTrigger}
              {...api.getItemTriggerProps({ value: item.value })}
            >
              {item.title}
              <span
                className={styles.ItemIndicator}
                {...api.getItemIndicatorProps({ value: item.value })}
              >
                <LuChevronDown />
              </span>
            </button>
          </h4>
          <div
            className={styles.ItemContent}
            {...api.getItemContentProps({ value: item.value })}
          >
            {item.content}
          </div>
        </div>
      ))}
    </div>
  )
}

export function AccordionNested() {
  const api = useAccordion({ defaultValue: ["account"] })
  return (
    <div className={styles.Root} {...api.getRootProps()}>
      {sections.map((section) => (
        <div
          key={section.value}
          className={styles.Item}
          {...api.getItemProps({ value: section.value })}
        >
          <h3 {...api.getItemHeaderProps({ value: section.value })}>
            <button
              className={styles.ItemTrigger}
              {...api.getItemTriggerProps({ value: section.value })}
            >
              {section.title}
              <span
                className={styles.ItemIndicator}
                {...api.getItemIndicatorProps({ value: section.value })}
              >
                <LuChevronDown />
              </span>
            </button>
          </h3>
          <div
            className={styles.ItemContent}
            data-nested=""
            {...api.getItemContentProps({ value: section.value })}
          >
            <NestedSection items={section.items} />
          </div>
        </div>
      ))}
    </div>
  )
}
