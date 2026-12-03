import * as styles from "./blockquote.css"

export function Blockquote(props: React.ComponentProps<"blockquote">) {
  const { children, ...rest } = props
  return (
    <blockquote className={styles.root} {...rest}>
      <span className={styles.label}>Note</span>
      {children}
    </blockquote>
  )
}
