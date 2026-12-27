import styles from "./holiday-mark.module.css"

// The Zag logomark's corners, from the logo's own path
const corners: [number, number][] = [
  [243.68, 67.79],
  [310.68, 13.03],
  [265.18, 112],
  [369.68, 7],
]

const bulbSpacing = 14
const bulbColors = ["red", "gold", "green", "white"] as const

/** Points every `bulbSpacing` units along the mark's zigzag */
function bulbPoints() {
  const points: [number, number][] = []
  for (let i = 0; i < corners.length - 1; i++) {
    const [x1, y1] = corners[i]
    const [x2, y2] = corners[i + 1]
    const length = Math.hypot(x2 - x1, y2 - y1)
    const count = Math.floor(length / bulbSpacing)
    for (let step = 1; step < count; step++) {
      const t = step / count
      points.push([x1 + (x2 - x1) * t, y1 + (y2 - y1) * t])
    }
  }
  return points
}

// Fixed positions so the server and the browser draw the same snow
const snow: [number, number, number][] = [
  [180, 20, 1.6],
  [205, 88, 1.2],
  [222, 40, 2],
  [290, 100, 1.4],
  [340, 70, 1.8],
  [392, 30, 1.3],
  [410, 95, 2],
  [430, 55, 1.2],
  [200, 120, 1.5],
  [355, 118, 1.2],
]

/** The Zag logomark strung with lights, a star on top */
export function HolidayMark() {
  const points = bulbPoints()
  const path = `M${corners.map(([x, y]) => `${x} ${y}`).join("L")}`
  const [starX, starY] = corners[corners.length - 1]

  return (
    <figure className={styles.root}>
      <svg
        viewBox="160 -14 290 150"
        className={styles.svg}
        role="img"
        aria-label="The Zag logo strung with holiday lights and a star on top"
      >
        {snow.map(([x, y, r], index) => (
          <circle key={index} cx={x} cy={y} r={r} className={styles.snow} />
        ))}
        <path d={path} className={styles.wire} />
        {points.map(([x, y], index) => (
          <circle
            key={index}
            cx={x}
            cy={y}
            r={4}
            className={styles.bulb}
            data-color={bulbColors[index % bulbColors.length]}
            style={{ animationDelay: `${(index % 5) * 0.35}s` }}
          />
        ))}
        <path
          className={styles.star}
          transform={`translate(${starX} ${starY})`}
          d="M0 -11 L3.2 -3.4 L11 -3.4 L4.8 1.6 L7 9.4 L0 4.8 L-7 9.4 L-4.8 1.6 L-11 -3.4 L-3.2 -3.4 Z"
        />
      </svg>
    </figure>
  )
}
