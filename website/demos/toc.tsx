import { normalizeProps, useMachine } from "@zag-js/react"
import * as toc from "@zag-js/toc"
import { useId, useMemo, useRef } from "react"
import styles from "../styles/machines/toc.module.css"

const sections = [
  {
    slug: "overview",
    label: "Overview",
    depth: 2,
    text: "Deploys build your app, run its checks and move traffic to the new version once it is healthy.",
  },
  {
    slug: "configure",
    label: "Configure",
    depth: 2,
    text: "Add a deploy file at the root of the project. It names the build command and the folder to publish.",
  },
  {
    slug: "environment",
    label: "Environment",
    depth: 3,
    text: "Set secrets per environment, so preview builds never read production keys.",
  },
  {
    slug: "deploy",
    label: "Deploy",
    depth: 2,
    text: "Push to the main branch to deploy. Every other branch gets its own preview link.",
  },
  {
    slug: "rollback",
    label: "Roll back",
    depth: 3,
    text: "Pick any earlier deploy and promote it. Traffic moves back in seconds, with no rebuild.",
  },
  {
    slug: "limits",
    label: "Limits",
    depth: 2,
    text: "Builds time out after 45 minutes, and each project keeps its last 100 deploys.",
  },
]

interface TocProps extends Omit<toc.Props, "id" | "items" | "scrollEl"> {}

export function Toc(props: TocProps) {
  const prefix = useId().replace(/[^a-zA-Z0-9]/g, "")
  const items = useMemo(
    () =>
      sections.map((section) => ({
        ...section,
        value: `${prefix}-${section.slug}`,
      })),
    [prefix],
  )

  const scrollRef = useRef<HTMLDivElement | null>(null)
  const service = useMachine(toc.machine, {
    id: useId(),
    items,
    scrollEl: () => scrollRef.current,
    ...props,
  })

  const api = toc.connect(service, normalizeProps)

  return (
    <div className={styles.Root} {...api.getRootProps()}>
      <nav className={styles.Nav} {...api.getNavProps()}>
        <h5 className={styles.Title} {...api.getTitleProps()}>
          On this page
        </h5>
        <ul className={styles.List} {...api.getListProps()}>
          <li className={styles.Indicator} {...api.getIndicatorProps()} />
          {items.map((item) => (
            <li
              key={item.value}
              className={styles.Item}
              {...api.getItemProps({ item })}
            >
              <a
                href={`#${item.value}`}
                className={styles.Link}
                {...api.getLinkProps({ item })}
              >
                {item.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <div className={styles.Scroller} ref={scrollRef}>
        {items.map((item) => (
          <section key={item.value} className={styles.Section}>
            {item.depth === 2 ? (
              <h2 id={item.value}>{item.label}</h2>
            ) : (
              <h3 id={item.value}>{item.label}</h3>
            )}
            <p>{item.text}</p>
            <p>
              Scroll this panel and the link for the section in view stays
              highlighted on the left.
            </p>
          </section>
        ))}
      </div>
    </div>
  )
}
