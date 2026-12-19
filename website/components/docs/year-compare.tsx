import styles from "./year-compare.module.css"

interface YearCompareRow {
  label: string
  before: number
  after: number
  /** show as millions, e.g. 26.8M */
  millions?: boolean
}

interface YearCompareProps {
  before: string
  after: string
  caption: string
  rows: YearCompareRow[]
}

const format = (value: number, millions?: boolean) =>
  millions ? `${(value / 1e6).toFixed(1)}M` : value.toLocaleString("en-US")

/** Two bars per row: last year against this year, scaled to the row's larger value */
export function YearCompare(props: YearCompareProps) {
  const { before, after, caption, rows } = props
  return (
    <figure className={styles.root}>
      <div className={styles.legend} aria-hidden>
        <span data-year="before">{before}</span>
        <span data-year="after">{after}</span>
      </div>
      {rows.map((row) => {
        const max = Math.max(row.before, row.after)
        const growth = row.after / row.before
        return (
          <div key={row.label} className={styles.row}>
            <div className={styles.head}>
              <span className={styles.label}>{row.label}</span>
              <span className={styles.growth}>{growth.toFixed(1)}×</span>
            </div>
            <div className={styles.bar} data-year="before">
              <span style={{ width: `${(row.before / max) * 100}%` }} />
              <span className={styles.value}>
                <span className={styles.srOnly}>{before}: </span>
                {format(row.before, row.millions)}
              </span>
            </div>
            <div className={styles.bar} data-year="after">
              <span style={{ width: `${(row.after / max) * 100}%` }} />
              <span className={styles.value}>
                <span className={styles.srOnly}>{after}: </span>
                {format(row.after, row.millions)}
              </span>
            </div>
          </div>
        )
      })}
      <figcaption className={styles.caption}>{caption}</figcaption>
    </figure>
  )
}
