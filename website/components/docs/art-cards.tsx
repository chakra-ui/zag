import Link from "next/link"
import type { ReactNode } from "react"
import { LuArrowRight } from "react-icons/lu"
import styles from "./art-cards.module.css"

type Art =
  | "install"
  | "components"
  | "concepts"
  | "machine"
  | "testing"
  | "agent"
  | "app-agent"
  | "utilities"
  | "styling"

interface ArtCard {
  title: string
  description: string
  href: string
  art: Art
}

const arts: Record<Exclude<Art, "utilities" | "styling">, () => ReactNode> = {
  install: () => (
    <div className={styles.terminal}>
      <span className={styles.prompt}>$</span> npm i @zag-js/react
      <span className={styles.caret} />
    </div>
  ),
  components: () => (
    <div className={styles.widgets}>
      <span className={styles.switch} />
      <span className={styles.checkbox}>✓</span>
      <span className={styles.slider}>
        <span />
      </span>
      <span className={styles.select}>Apple</span>
    </div>
  ),
  concepts: () => (
    <div className={styles.chart}>
      <span>idle</span>
      <i />
      <span data-active="">running</span>
      <i />
      <span>paused</span>
    </div>
  ),
  machine: () => (
    <div className={styles.code}>
      <div>
        <b>createMachine</b>({"{"}
      </div>
      <div className={styles.indent}>initialState: "idle",</div>
      <div className={styles.indent}>states: {"{ … }"},</div>
      <div>{"})"}</div>
    </div>
  ),
  testing: () => (
    <div className={styles.checks}>
      <div>
        <span>✓</span> opens on Enter
      </div>
      <div>
        <span>✓</span> closes on Escape
      </div>
      <div>
        <span>✓</span> returns focus
      </div>
    </div>
  ),
  agent: () => (
    <div className={styles.agent}>
      <div className={styles.message}>
        Use the zag skill to build a combobox
      </div>
      <div className={styles.reply}>
        <span>✓</span> combobox.tsx
      </div>
    </div>
  ),
  "app-agent": () => (
    <div className={styles.agent}>
      <div className={styles.message}>Switch to yearly and save</div>
      <div className={styles.form}>
        <span>Plan</span>
        <span className={styles.select}>Yearly</span>
        <span>Renew</span>
        <span className={styles.switch} />
      </div>
      <div className={styles.reply}>
        <span>✓</span> 3 steps, 1 call
      </div>
    </div>
  ),
}

const extra: Record<"utilities" | "styling", () => ReactNode> = {
  utilities: () => (
    <div className={styles.stack}>
      <span>scroll lock</span>
      <span>focus trap</span>
      <span>hotkeys</span>
    </div>
  ),
  styling: () => (
    <div className={styles.system}>
      <div className={styles.tokens}>
        <span className={styles.swatch} data-tone="ink" />
        <span className={styles.swatch} data-tone="primary" />
        <span className={styles.swatch} data-tone="soft" />
        <span className={styles.swatch} data-tone="line" />
        <span className={styles.type}>Aa</span>
      </div>
      <div className={styles.variants}>
        <span className={styles.button} data-variant="solid">
          Save
        </span>
        <span className={styles.button} data-variant="outline">
          Cancel
        </span>
      </div>
    </div>
  ),
}

/** Link cards with a small drawing of what each page covers */
export function ArtCards(props: { items: ArtCard[] }) {
  return (
    <div className={styles.root}>
      {props.items.map((item) => (
        <Link key={item.href} href={item.href} className={styles.card}>
          <div className={styles.art} aria-hidden="true">
            <div className={styles.drawing}>
              {item.art === "utilities" || item.art === "styling"
                ? extra[item.art]()
                : arts[item.art]()}
            </div>
          </div>
          <div className={styles.body}>
            <div className={styles.title}>
              {item.title}{" "}
              <LuArrowRight className={styles.arrow} aria-hidden="true" />
            </div>
            <div className={styles.description}>{item.description}</div>
          </div>
        </Link>
      ))}
    </div>
  )
}
