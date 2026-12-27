"use client"

import * as menu from "@zag-js/menu"
import { normalizeProps, Portal, useMachine } from "@zag-js/react"
import { LogoWithLink } from "components/logo"
import { FrameworkSelect } from "components/docs/framework-select"
import { navControl } from "components/nav/control"
import { ThemeToggle } from "components/theme-toggle"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { HiCheck, HiChevronDown } from "react-icons/hi"
import { LuArrowLeft, LuArrowRight } from "react-icons/lu"
import * as styles from "../examples.css"

export interface BarGroup {
  slug: string
  title: string
  count: number
  category: string
}

interface ExamplesBarProps {
  groups: BarGroup[]
  categories: string[]
}

export function ExamplesBar(props: ExamplesBarProps) {
  const { groups, categories } = props
  const router = useRouter()
  const pathname = usePathname()
  const index = groups.findIndex(
    (group) => pathname === `/examples/${group.slug}`,
  )
  const current = groups[index]
  const prev = groups[index - 1]
  const next = groups[index + 1]

  const service = useMachine(menu.machine, {
    id: "examples-component",
    positioning: { strategy: "fixed", placement: "bottom", gutter: 6 },
    onSelect({ value }) {
      router.push(`/examples/${value}`)
    },
  })
  const api = menu.connect(service, normalizeProps)

  return (
    <header className={styles.bar}>
      <div className={styles.barStart}>
        <LogoWithLink />
      </div>

      <div className={styles.barCenter}>
        <NavArrow
          group={prev}
          label="Previous component"
          icon={<LuArrowLeft />}
        />
        <button className={styles.switcher} {...api.getTriggerProps()}>
          {current?.title ?? "Pick a component"}
          <HiChevronDown className={styles.switcherChevron} aria-hidden />
        </button>
        <NavArrow group={next} label="Next component" icon={<LuArrowRight />} />
      </div>

      <div className={styles.barEnd}>
        <FrameworkSelect id="examples-framework" />
        <ThemeToggle className={navControl} />
      </div>

      {api.open && (
        <Portal>
          <div className={styles.menuPositioner} {...api.getPositionerProps()}>
            <div className={styles.menuContent} {...api.getContentProps()}>
              <div {...api.getListProps()}>
                {categories.map((category) => {
                  const items = groups.filter(
                    (group) => group.category === category,
                  )
                  if (!items.length) return null
                  const groupId = `examples-${category}`
                  return (
                    <div
                      key={category}
                      className={styles.menuGroup}
                      {...api.getItemGroupProps({ id: groupId })}
                    >
                      <div
                        className={styles.menuGroupLabel}
                        {...api.getItemGroupLabelProps({ htmlFor: groupId })}
                      >
                        {category}
                      </div>
                      {items.map((group) => (
                        <div
                          key={group.slug}
                          className={styles.menuItem}
                          {...api.getItemProps({ value: group.slug })}
                        >
                          {group.title}
                          {group.slug === current?.slug ? (
                            <HiCheck className={styles.menuCheck} aria-hidden />
                          ) : (
                            <span className={styles.menuCount}>
                              {group.count}
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        </Portal>
      )}
    </header>
  )
}

function NavArrow(props: {
  group: BarGroup | undefined
  label: string
  icon: React.ReactNode
}) {
  if (!props.group) {
    return (
      <span className={navControl} aria-hidden data-disabled>
        {props.icon}
      </span>
    )
  }
  return (
    <Link
      href={`/examples/${props.group.slug}`}
      className={navControl}
      aria-label={`${props.label}: ${props.group.title}`}
      title={props.group.title}
    >
      {props.icon}
    </Link>
  )
}
