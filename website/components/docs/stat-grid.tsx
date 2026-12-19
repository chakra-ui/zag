import styles from "./stat-grid.module.css"

interface Stat {
  value: string
  label: string
  /** a short line under the label, like a comparison */
  note?: string
}

/** Big numbers in a grid, two across */
export function StatGrid(props: { stats: Stat[] }) {
  return (
    <dl className={styles.root}>
      {props.stats.map((stat) => (
        <div key={stat.label} className={styles.stat}>
          <dt className={styles.label}>{stat.label}</dt>
          <dd className={styles.value}>{stat.value}</dd>
          {stat.note && <dd className={styles.note}>{stat.note}</dd>}
        </div>
      ))}
    </dl>
  )
}
