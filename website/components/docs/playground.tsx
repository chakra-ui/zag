import { playground } from "styled-system/recipes"

type OptionSet<V> = { default: V; options: V[]; required?: boolean }

type PlaygroundProps<T> = {
  name: string
  component: React.ComponentType<T>
  defaultProps?: Partial<{ [K in keyof T]: T[K] | OptionSet<T[K]> }>
}

const isOptionSet = (value: unknown): value is OptionSet<unknown> =>
  typeof value === "object" && value !== null && "options" in value

function getProps(defaults: Record<string, unknown>) {
  return Object.fromEntries(
    Object.entries(defaults).map(([key, value]) => [
      key,
      isOptionSet(value) ? value.default : value,
    ]),
  )
}

/** The demo at the top of a component page */
export function Playground<T extends object>(props: PlaygroundProps<T>) {
  const { component: Component } = props
  const values = getProps((props.defaultProps ?? {}) as Record<string, unknown>)
  const styles = playground()

  return (
    <div className={styles.root}>
      <div className={styles.stage} data-demo-stage>
        <Component {...(values as T)} />
      </div>
    </div>
  )
}
