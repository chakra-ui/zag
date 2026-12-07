import { normalizeProps, useMachine } from "@zag-js/react"
import * as tabs from "@zag-js/tabs"
import { useEffect, useId, useState } from "react"
import {
  LuBell,
  LuLoaderCircle,
  LuCheck,
  LuShield,
  LuUser,
} from "react-icons/lu"
import styles from "../../styles/machines/tabs.module.css"
import { Ghost, Log, Logs, Row, Stack, show } from "./shared"

/* -----------------------------------------------------------------------------
 * Product tabs, shared by most demos
 * -----------------------------------------------------------------------------*/

interface Item {
  value: string
  label: string
  content: React.ReactNode
}

const specs = [
  { label: "Material", value: "100% merino wool" },
  { label: "Fit", value: "Relaxed" },
  { label: "Care", value: "Machine wash cold" },
]

export function Details() {
  return (
    <div className={styles.Panel}>
      <p>
        A lightweight crew that keeps you warm without the bulk, from a chilly
        commute to a long hike.
      </p>
      <dl className={styles.Specs}>
        {specs.map((spec) => (
          <div key={spec.label}>
            <dt>{spec.label}</dt>
            <dd>{spec.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

const policies = [
  "Free standard shipping on orders over $50",
  "Arrives in 3 to 5 business days",
  "Free returns within 30 days",
]

export function Shipping() {
  return (
    <ul className={styles.Checklist}>
      {policies.map((policy) => (
        <li key={policy}>
          <LuCheck aria-hidden />
          {policy}
        </li>
      ))}
    </ul>
  )
}

export function Reviews() {
  return (
    <div className={styles.Panel}>
      <p className={styles.Rating}>
        <span aria-hidden>★★★★★</span>
        <strong>4.8</strong> from 126 reviews
      </p>
      <blockquote className={styles.Quote}>
        “Soft, warm, and it still looks new after a whole winter of wear.”
        <cite>Priya, verified buyer</cite>
      </blockquote>
    </div>
  )
}

const product: Item[] = [
  { value: "details", label: "Details", content: <Details /> },
  { value: "shipping", label: "Shipping", content: <Shipping /> },
  { value: "reviews", label: "Reviews", content: <Reviews /> },
]

function useTabs(props: Partial<tabs.Props> = {}) {
  const service = useMachine(tabs.machine, {
    id: useId(),
    defaultValue: "details",
    ...props,
  })
  return tabs.connect(service, normalizeProps)
}

interface ViewProps {
  api: tabs.Api
  items?: Item[]
  disabled?: string
  indicator?: boolean
  label?: string
}

function View(props: ViewProps) {
  const { api, items = product } = props
  return (
    <div className={styles.Root} {...api.getRootProps()}>
      <div
        className={styles.List}
        aria-label={props.label ?? "Product"}
        {...api.getListProps()}
      >
        {items.map((item) => (
          <button
            key={item.value}
            className={styles.Trigger}
            {...api.getTriggerProps({
              value: item.value,
              disabled: props.disabled === item.value,
            })}
          >
            {item.label}
          </button>
        ))}
        {props.indicator && (
          <div className={styles.Indicator} {...api.getIndicatorProps()} />
        )}
      </div>
      {items.map((item) => (
        <div
          key={item.value}
          className={styles.Content}
          {...api.getContentProps({ value: item.value })}
        >
          {item.content}
        </div>
      ))}
    </div>
  )
}

/* -----------------------------------------------------------------------------
 * Basics
 * -----------------------------------------------------------------------------*/

export function TabsInitialValue() {
  const api = useTabs({ defaultValue: "shipping" })
  return <View api={api} indicator />
}

export function TabsControlled() {
  const [value, setValue] = useState<string | null>("details")
  const [reason, setReason] = useState<string>()
  const api = useTabs({
    value,
    onValueChange(details) {
      setValue(details.value)
      setReason(details.reason)
    },
  })
  return (
    <Stack>
      <View api={api} indicator />
      <Row>
        <Ghost
          onClick={() => {
            setValue("reviews")
            setReason(undefined)
          }}
        >
          Read reviews
        </Ghost>
      </Row>
      <Logs>
        <Log label="value" value={show(value)} />
        <Log label="reason" value={show(reason)} />
      </Logs>
    </Stack>
  )
}

const settings: Array<Item & { icon: React.ReactNode }> = [
  {
    value: "profile",
    label: "Profile",
    icon: <LuUser />,
    content: "Your name and photo appear on comments and in the member list.",
  },
  {
    value: "notifications",
    label: "Notifications",
    icon: <LuBell />,
    content: "Choose which updates reach your inbox and which stay in the app.",
  },
  {
    value: "security",
    label: "Security",
    icon: <LuShield />,
    content:
      "Turn on two-step sign-in and review the devices signed in to your account.",
  },
]

export function TabsVertical() {
  const api = useTabs({ orientation: "vertical", defaultValue: "profile" })
  return (
    <div className={styles.Root} {...api.getRootProps()}>
      <div
        className={styles.List}
        aria-label="Settings"
        {...api.getListProps()}
      >
        {settings.map((item) => (
          <button
            key={item.value}
            className={styles.Trigger}
            {...api.getTriggerProps({ value: item.value })}
          >
            <span className={styles.Icon}>{item.icon}</span>
            {item.label}
          </button>
        ))}
        <div className={styles.Indicator} {...api.getIndicatorProps()} />
      </div>
      {settings.map((item) => (
        <div
          key={item.value}
          className={styles.Content}
          {...api.getContentProps({ value: item.value })}
        >
          <strong>{item.label}</strong>
          {item.content}
        </div>
      ))}
    </div>
  )
}

/* -----------------------------------------------------------------------------
 * Indicator
 * -----------------------------------------------------------------------------*/

export function TabsIndicator() {
  const api = useTabs()
  return <View api={api} indicator />
}

export function TabsPreviewOnHover() {
  const api = useTabs({ previewOnHover: true })
  return <View api={api} indicator />
}

/* -----------------------------------------------------------------------------
 * Disabled tab
 * -----------------------------------------------------------------------------*/

// No reviews yet, so the tab can't open
export function TabsDisabled() {
  const api = useTabs()
  return (
    <div className={styles.Root} {...api.getRootProps()}>
      <div className={styles.List} aria-label="Product" {...api.getListProps()}>
        {product.map((item) => (
          <button
            key={item.value}
            className={styles.Trigger}
            {...api.getTriggerProps({
              value: item.value,
              disabled: item.value === "reviews",
            })}
          >
            {item.label}
            {item.value === "reviews" && (
              <span className={styles.Badge}>0</span>
            )}
          </button>
        ))}
        <div className={styles.Indicator} {...api.getIndicatorProps()} />
      </div>
      {product.map((item) => (
        <div
          key={item.value}
          className={styles.Content}
          {...api.getContentProps({ value: item.value })}
        >
          {item.content}
        </div>
      ))}
    </div>
  )
}

/* -----------------------------------------------------------------------------
 * Keyboard
 * -----------------------------------------------------------------------------*/

// Each tab loads its content when it opens, like reviews from a server
function useReport(value: string | null) {
  const [loaded, setLoaded] = useState<string | null>(null)
  useEffect(() => {
    if (value == null) return
    setLoaded(null)
    const timer = setTimeout(() => setLoaded(value), 700)
    return () => clearTimeout(timer)
  }, [value])
  return loaded === value
}

export function TabsManual() {
  const api = useTabs({ activationMode: "manual" })
  const ready = useReport(api.value)
  return (
    <div className={styles.Root} {...api.getRootProps()}>
      <div className={styles.List} aria-label="Reports" {...api.getListProps()}>
        {product.map((item) => (
          <button
            key={item.value}
            className={styles.Trigger}
            {...api.getTriggerProps({ value: item.value })}
          >
            {item.label}
          </button>
        ))}
        <div className={styles.Indicator} {...api.getIndicatorProps()} />
      </div>
      {product.map((item) => (
        <div
          key={item.value}
          className={styles.Content}
          aria-busy={!ready}
          {...api.getContentProps({ value: item.value })}
        >
          {ready ? (
            item.content
          ) : (
            <span className={styles.Loading}>
              <LuLoaderCircle className={styles.Spinner} aria-hidden />
              Loading {item.label.toLowerCase()}
            </span>
          )}
        </div>
      ))}
    </div>
  )
}

export function TabsNoLoop() {
  const api = useTabs({ loopFocus: false })
  return <View api={api} indicator />
}

export function TabsRtl() {
  const api = useTabs({ dir: "rtl", defaultValue: "inbox" })
  return (
    <div dir="rtl">
      <View
        api={api}
        indicator
        label="البريد"
        items={[
          {
            value: "inbox",
            label: "الوارد",
            content: "لديك أربع رسائل جديدة.",
          },
          { value: "sent", label: "المرسل", content: "أرسلت رسالتين اليوم." },
          { value: "drafts", label: "المسودات", content: "لا توجد مسودات." },
        ]}
      />
    </div>
  )
}

/* -----------------------------------------------------------------------------
 * Content
 * -----------------------------------------------------------------------------*/

export function TabsDeselectable() {
  const [value, setValue] = useState<string | null>(null)
  const api = useTabs({
    value,
    deselectable: true,
    onValueChange: (details) => setValue(details.value),
  })
  const panels = [
    { value: "console", label: "Console", content: "3 warnings, 0 errors" },
    {
      value: "network",
      label: "Network",
      content: "24 requests, 1.2 MB transferred",
    },
  ]
  return (
    <div className={styles.Drawer} {...api.getRootProps()}>
      {panels.map((item) => (
        <div
          key={item.value}
          className={styles.DrawerContent}
          {...api.getContentProps({ value: item.value })}
        >
          {item.content}
        </div>
      ))}
      <div
        className={styles.DrawerList}
        aria-label="Tools"
        {...api.getListProps()}
      >
        {panels.map((item) => (
          <button
            key={item.value}
            className={styles.DrawerTrigger}
            {...api.getTriggerProps({ value: item.value })}
          >
            {item.label}
          </button>
        ))}
        <span className={styles.DrawerHint}>
          {value ? "Click the open tab to close it" : "Open a tool"}
        </span>
      </div>
    </div>
  )
}

export function TabsAnimated() {
  const api = useTabs()
  return (
    <div className={styles.Root} {...api.getRootProps()}>
      <div className={styles.List} aria-label="Product" {...api.getListProps()}>
        {product.map((item) => (
          <button
            key={item.value}
            className={styles.Trigger}
            {...api.getTriggerProps({ value: item.value })}
          >
            {item.label}
          </button>
        ))}
        <div className={styles.Indicator} {...api.getIndicatorProps()} />
      </div>
      <div className={styles.Slides}>
        {product.map((item) => (
          <div
            key={item.value}
            className={styles.Slide}
            {...api.getContentProps({ value: item.value })}
          >
            {item.content}
          </div>
        ))}
      </div>
    </div>
  )
}

/* -----------------------------------------------------------------------------
 * Navigation
 * -----------------------------------------------------------------------------*/

export function TabsLinks() {
  const [href, setHref] = useState("#details")
  const api = useTabs({
    navigate(details) {
      // Hand the link to your router; this demo just records it
      setHref(new URL(details.href).hash)
    },
  })
  return (
    <Stack>
      <div className={styles.Root} {...api.getRootProps()}>
        <nav
          className={styles.List}
          aria-label="Product"
          {...api.getListProps()}
        >
          {product.map((item) => (
            <a
              key={item.value}
              href={`#${item.value}`}
              className={styles.Trigger}
              {...(api.getTriggerProps({
                value: item.value,
              }) as React.ComponentProps<"a">)}
            >
              {item.label}
            </a>
          ))}
          <div className={styles.Indicator} {...api.getIndicatorProps()} />
        </nav>
        {product.map((item) => (
          <div
            key={item.value}
            className={styles.Content}
            {...api.getContentProps({ value: item.value })}
          >
            {item.content}
          </div>
        ))}
      </div>
      <Log label="navigate" value={href} />
    </Stack>
  )
}

const tabValues = product.map((item) => item.value)

// Only accept values the tabs know, so a stale link falls back to the first tab
const readTab = () => {
  const tab = new URLSearchParams(window.location.search).get("tab")
  return tab && tabValues.includes(tab) ? tab : "details"
}

export function TabsUrl() {
  const [value, setValue] = useState("details")

  useEffect(() => {
    setValue(readTab())
    const onPopState = () => setValue(readTab())
    window.addEventListener("popstate", onPopState)
    return () => window.removeEventListener("popstate", onPopState)
  }, [])

  const api = useTabs({
    value,
    onValueChange(details) {
      if (!details.value) return
      setValue(details.value)
      const url = new URL(window.location.href)
      url.searchParams.set("tab", details.value)
      window.history.replaceState(null, "", url)
    },
  })

  return (
    <Stack>
      <View api={api} indicator />
      <Log label="url" value={`?tab=${value}`} />
    </Stack>
  )
}

export function TabsProgrammatic() {
  const api = useTabs()
  return (
    <Stack>
      <View api={api} indicator />
      <Row>
        <Ghost onClick={() => api.selectPrevious()}>Previous</Ghost>
        <Ghost onClick={() => api.selectNext()}>Next</Ghost>
        <Ghost onClick={() => api.focus()}>Focus tabs</Ghost>
      </Row>
    </Stack>
  )
}
