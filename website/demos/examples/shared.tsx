import styles from "./shared.module.css"

/** Prints the latest payload of a callback under a demo */
export function Log(props: {
  label: string
  value: React.ReactNode
  /** Keeps a long value on one line, so it can't resize the demo */
  truncate?: boolean
}) {
  return (
    <output
      className={styles.Log}
      data-truncate={props.truncate ? "" : undefined}
    >
      {props.label} <strong>{props.value}</strong>
    </output>
  )
}

/** Groups several Logs */
export function Logs(props: { children: React.ReactNode }) {
  return <div className={styles.Logs}>{props.children}</div>
}

export function Stack(props: { children: React.ReactNode; align?: "center" }) {
  return (
    <div className={styles.Stack} data-align={props.align}>
      {props.children}
    </div>
  )
}

export function Row(props: { children: React.ReactNode }) {
  return <div className={styles.Row}>{props.children}</div>
}

/** Buttons that change the demo from outside, centered at the bottom */
export function Controls(props: { children: React.ReactNode }) {
  return <div className={styles.Controls}>{props.children}</div>
}

/** Outside control for controlled demos */
export function Button(props: React.ComponentProps<"button">) {
  const { className, ...rest } = props
  const classes = className ? `${styles.Button} ${className}` : styles.Button
  return <button type="button" className={classes} {...rest} />
}

export function Ghost(props: React.ComponentProps<"button">) {
  return <button type="button" className={styles.Ghost} {...props} />
}

export const show = (value: unknown) =>
  value == null || value === ""
    ? "—"
    : typeof value === "string"
      ? value
      : JSON.stringify(value)
