import * as navigationMenu from "@zag-js/navigation-menu"
import { normalizeProps, useMachine } from "@zag-js/react"
import { useId, useState } from "react"
import type { IconType } from "react-icons"
import {
  LuArrowRight,
  LuBookOpen,
  LuBuilding2,
  LuChartColumn,
  LuChevronDown,
  LuGraduationCap,
  LuMessagesSquare,
  LuNewspaper,
  LuPlug,
  LuRocket,
  LuShieldCheck,
  LuUsers,
  LuWorkflow,
} from "react-icons/lu"
import { Presence } from "../../components/docs/presence"
import styles from "../../styles/machines/navigation-menu.module.css"
import { Button, Controls, Log, Logs, Stack, show } from "./shared"

/* -----------------------------------------------------------------------------
 * Shared parts
 * -----------------------------------------------------------------------------*/

interface MenuLink {
  title: string
  description: string
  icon: IconType
}

interface Menu {
  value: string
  label: string
  links: MenuLink[]
  featured?: { title: string; description: string }
}

const menus: Menu[] = [
  {
    value: "products",
    label: "Products",
    featured: {
      title: "Workflows 2.0",
      description: "Build automations from a visual editor, no code needed.",
    },
    links: [
      {
        title: "Analytics",
        description: "See how people use your product.",
        icon: LuChartColumn,
      },
      {
        title: "Automation",
        description: "Run repetitive work on a schedule.",
        icon: LuWorkflow,
      },
      {
        title: "Integrations",
        description: "Connect the tools you already use.",
        icon: LuPlug,
      },
      {
        title: "Security",
        description: "Roles, single sign-on and audit logs.",
        icon: LuShieldCheck,
      },
    ],
  },
  {
    value: "solutions",
    label: "Solutions",
    links: [
      {
        title: "Startups",
        description: "Launch fast with sensible defaults.",
        icon: LuRocket,
      },
      {
        title: "Enterprise",
        description: "Scale across teams and regions.",
        icon: LuBuilding2,
      },
      {
        title: "Agencies",
        description: "Manage every client in one place.",
        icon: LuUsers,
      },
    ],
  },
  {
    value: "resources",
    label: "Resources",
    links: [
      {
        title: "Documentation",
        description: "Guides and API reference.",
        icon: LuBookOpen,
      },
      {
        title: "Academy",
        description: "Free courses for every level.",
        icon: LuGraduationCap,
      },
      {
        title: "Changelog",
        description: "What shipped this month.",
        icon: LuNewspaper,
      },
      {
        title: "Community",
        description: "Ask questions, share what you built.",
        icon: LuMessagesSquare,
      },
    ],
  },
]

// Leaves room for the arrow between the header and the viewport
const viewportPositioning = { gutter: 16 }

function useNav(props: Partial<navigationMenu.Props> = {}) {
  const service = useMachine(navigationMenu.machine, { id: useId(), ...props })
  return navigationMenu.connect(service, normalizeProps)
}

// The demo links point nowhere, so keep the page from jumping
const preventNavigation = (event: CustomEvent) => {
  event.detail?.originalEvent?.preventDefault()
}

const toHref = (title: string) => `#${title.toLowerCase().replace(/ /g, "-")}`

interface LinkOptions {
  current?: string
  closeOnClick?: boolean
  onLinkSelect?: (title: string) => void
}

function getLinkProps(
  api: navigationMenu.Api,
  value: string,
  title: string,
  options: LinkOptions,
) {
  return api.getLinkProps({
    value,
    current: options.current === title,
    closeOnClick: options.closeOnClick,
    onSelect(event) {
      preventNavigation(event)
      options.onLinkSelect?.(title)
    },
  })
}

function Trigger(props: {
  api: navigationMenu.Api
  menu: Menu
  disabled?: boolean
}) {
  const { api, menu, disabled } = props
  return (
    <button
      className={styles.Trigger}
      {...api.getTriggerProps({ value: menu.value, disabled })}
    >
      {menu.label}
      <LuChevronDown className={styles.Chevron} aria-hidden />
    </button>
  )
}

/** The links inside an item's content */
function Panel(props: { api: navigationMenu.Api; menu: Menu } & LinkOptions) {
  const { api, menu, ...options } = props
  return (
    <div
      className={styles.Panel}
      data-featured={menu.featured ? "" : undefined}
      data-orientation={api.orientation}
    >
      {menu.featured && (
        <a
          href={toHref(menu.featured.title)}
          className={styles.Featured}
          {...getLinkProps(api, menu.value, menu.featured.title, options)}
        >
          <span className={styles.FeaturedBadge}>New</span>
          <strong>{menu.featured.title}</strong>
          <span className={styles.FeaturedText}>
            {menu.featured.description}
          </span>
          <span className={styles.FeaturedMore}>
            Learn more <LuArrowRight aria-hidden />
          </span>
        </a>
      )}
      <ul className={styles.LinkList}>
        {menu.links.map((link) => (
          <li key={link.title}>
            <a
              href={toHref(link.title)}
              className={styles.LinkCard}
              {...getLinkProps(api, menu.value, link.title, options)}
            >
              <span className={styles.LinkIcon}>
                <link.icon aria-hidden />
              </span>
              <span className={styles.LinkText}>
                <strong>{link.title}</strong>
                <span>{link.description}</span>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}

function PricingItem(props: { api: navigationMenu.Api } & LinkOptions) {
  const { api, ...options } = props
  return (
    <li {...api.getItemProps({ value: "pricing" })}>
      <a
        href="#pricing"
        className={styles.TopLink}
        {...getLinkProps(api, "pricing", "Pricing", options)}
      >
        Pricing
      </a>
    </li>
  )
}

function Brand() {
  return (
    <a
      href="#home"
      className={styles.Brand}
      aria-label="Zag home"
      onClick={(event) => event.preventDefault()}
    >
      <svg viewBox="236 0 141 120" fill="none" aria-hidden="true">
        <path
          d="M243.68 67.7895L310.68 13.0287L265.18 112L369.68 7"
          stroke="#00C65E"
          strokeWidth="19"
        />
      </svg>
    </a>
  )
}

/* -----------------------------------------------------------------------------
 * Each item's content under its own trigger
 * -----------------------------------------------------------------------------*/

interface HeaderProps extends LinkOptions {
  api: navigationMenu.Api
  disabled?: string
  indicator?: boolean
}

function Header(props: HeaderProps) {
  const { api, disabled, indicator, ...options } = props
  return (
    <div className={styles.Example}>
      <header className={styles.Header}>
        <Brand />
        <nav className={styles.Root} {...api.getRootProps()}>
          <ul className={styles.List} {...api.getListProps()}>
            {menus.map((menu) => {
              const isDisabled = disabled === menu.value
              return (
                <li
                  key={menu.value}
                  className={styles.Item}
                  {...api.getItemProps({
                    value: menu.value,
                    disabled: isDisabled,
                  })}
                >
                  <Trigger api={api} menu={menu} disabled={isDisabled} />
                  <Presence
                    className={styles.Content}
                    {...api.getContentProps({ value: menu.value })}
                  >
                    <Panel api={api} menu={menu} {...options} />
                  </Presence>
                </li>
              )
            })}
            <PricingItem api={api} {...options} />
            {indicator && (
              <li className={styles.Underline} {...api.getIndicatorProps()} />
            )}
          </ul>
        </nav>
      </header>
    </div>
  )
}

/* -----------------------------------------------------------------------------
 * All content in one shared viewport
 * -----------------------------------------------------------------------------*/

interface ViewportHeaderProps {
  api: navigationMenu.Api
  align?: "start" | "center" | "end"
}

export function ViewportHeader(props: ViewportHeaderProps) {
  const { api, align } = props
  const vertical = api.orientation === "vertical"
  return (
    <div className={styles.Example} data-orientation={api.orientation}>
      <header className={styles.Header} data-orientation={api.orientation}>
        {!vertical && <Brand />}
        <nav className={styles.Root} {...api.getRootProps()}>
          <ul className={styles.List} {...api.getListProps()}>
            {menus.map((menu) => (
              <li
                key={menu.value}
                className={styles.Item}
                {...api.getItemProps({ value: menu.value })}
              >
                <Trigger api={api} menu={menu} />
                <span {...api.getTriggerProxyProps({ value: menu.value })} />
                <span {...api.getViewportProxyProps({ value: menu.value })} />
              </li>
            ))}
            <PricingItem api={api} />
            <li className={styles.Indicator} {...api.getIndicatorProps()}>
              <div className={styles.Arrow} {...api.getArrowProps()} />
            </li>
          </ul>

          <div
            className={styles.ViewportPositioner}
            {...api.getViewportPositionerProps({ align })}
          >
            <Presence
              className={styles.Viewport}
              keepMounted
              {...api.getViewportProps({ align })}
            >
              {menus.map((menu) => (
                <Presence
                  key={menu.value}
                  className={styles.ViewportContent}
                  keepMounted
                  {...api.getContentProps({ value: menu.value })}
                >
                  <Panel api={api} menu={menu} />
                </Presence>
              ))}
            </Presence>
          </div>
        </nav>
      </header>
    </div>
  )
}

/* -----------------------------------------------------------------------------
 * Demos
 * -----------------------------------------------------------------------------*/

export function NavigationMenuBasic() {
  const api = useNav()
  return <Header api={api} />
}

export function NavigationMenuControlled() {
  const [value, setValue] = useState("")
  const api = useNav({
    value,
    onValueChange: (details) => setValue(details.value),
  })
  return (
    <Stack>
      <Header api={api} />
      <Log label="value" value={show(value)} />
      <Controls>
        <Button onClick={() => setValue("products")}>Open Products</Button>
        <Button onClick={() => setValue("")}>Close</Button>
      </Controls>
    </Stack>
  )
}

export function NavigationMenuValueChange() {
  const [details, setDetails] = useState<navigationMenu.ValueChangeDetails>()
  const api = useNav({ onValueChange: setDetails })
  return (
    <Stack>
      <Header api={api} />
      <Logs>
        <Log label="value" value={show(details?.value)} />
        <Log label="reason" value={show(details?.reason)} />
      </Logs>
    </Stack>
  )
}

export function NavigationMenuDelays() {
  const api = useNav({ openDelay: 400, closeDelay: 300 })
  return <Header api={api} />
}

export function NavigationMenuClickOnly() {
  const api = useNav({ disableHoverTrigger: true })
  return <Header api={api} />
}

export function NavigationMenuKeepOpen() {
  const [link, setLink] = useState("")
  const api = useNav()
  return (
    <Stack>
      <Header api={api} closeOnClick={false} onLinkSelect={setLink} />
      <Log label="selected" value={show(link)} />
    </Stack>
  )
}

export function NavigationMenuCurrent() {
  const api = useNav()
  return <Header api={api} current="Pricing" />
}

export function NavigationMenuDisabled() {
  const api = useNav()
  return <Header api={api} disabled="solutions" />
}

export function NavigationMenuIndicator() {
  const api = useNav()
  return <Header api={api} indicator />
}

export function NavigationMenuViewport() {
  const api = useNav({ positioning: viewportPositioning })
  return <ViewportHeader api={api} />
}

export function NavigationMenuAlign() {
  const api = useNav({ positioning: viewportPositioning })
  return <ViewportHeader api={api} align="start" />
}

export function NavigationMenuVertical() {
  const api = useNav({
    orientation: "vertical",
    positioning: viewportPositioning,
  })
  return <ViewportHeader api={api} />
}

export function NavigationMenuRtl() {
  const api = useNav({ dir: "rtl" })
  return (
    <div dir="rtl" className={styles.Rtl}>
      <Header api={api} />
    </div>
  )
}
