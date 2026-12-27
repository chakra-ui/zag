import { apgPatterns } from "lib/apg"
import {
  LuAccessibility,
  LuArrowUpRight,
  LuCode,
  LuShapes,
} from "react-icons/lu"
import { MachineDiagram } from "../machine-diagram"
import * as styles from "./resource-link.css"

interface ResourceLinkItem {
  npmUrl: string
  version: string
  logicUrl?: string
  sourceUrl: string
}

const Arrow = () => <LuArrowUpRight className={styles.arrow} aria-hidden />

export function ResourceLinkGroup(props: {
  pkg: string
  item: ResourceLinkItem
  /** the component's page in the demo gallery, when it has one */
  examplesHref?: string | undefined
}) {
  const { pkg, item, examplesHref } = props
  const pattern = apgPatterns[pkg]

  return (
    <div className={styles.root}>
      {item.logicUrl && (
        <MachineDiagram
          url={item.logicUrl}
          name={pkg.replace("@zag-js/", "")}
        />
      )}
      <a
        href={item.sourceUrl}
        target="_blank"
        rel="noreferrer"
        className={styles.action}
      >
        <LuCode aria-hidden />
        Source
        <Arrow />
      </a>
      {pattern && (
        <a
          href={pattern.url}
          target="_blank"
          rel="noreferrer"
          className={styles.action}
          aria-label={`WAI-ARIA ${pattern.label} pattern`}
          title={`WAI-ARIA ${pattern.label} pattern`}
        >
          <LuAccessibility aria-hidden />
          WAI-ARIA
          <Arrow />
        </a>
      )}
      {examplesHref && <ExamplesLink href={examplesHref} />}
    </div>
  )
}

/** Opens the demo gallery in a new tab, like the other resources */
export function ExamplesLink(props: { href: string; label?: string }) {
  return (
    <a
      href={props.href}
      target="_blank"
      rel="noopener"
      className={styles.action}
    >
      <LuShapes aria-hidden />
      {props.label ?? "Examples"}
      <Arrow />
    </a>
  )
}
