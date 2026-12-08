import styles from "./how-it-fits.module.css"

const boxes = [
  { x: 20, title: "machine", lines: ["state, events,", "keyboard, focus"] },
  { x: 255, title: "connect", lines: ["props and ARIA", "for each part"] },
  { x: 490, title: "your markup", lines: ["your elements,", "your styles"] },
]

/** A machine's behavior reaches your markup through connect */
export function HowItFits() {
  return (
    <figure className={styles.root}>
      <svg
        viewBox="0 0 680 120"
        role="img"
        aria-label="The machine holds state, events, keyboard and focus logic. connect turns it into props and ARIA attributes for each part. You spread those on your own elements and style them however you like."
      >
        <defs>
          <marker
            id="how-it-fits-arrow"
            viewBox="0 0 8 8"
            refX="7"
            refY="4"
            markerWidth="7"
            markerHeight="7"
            orient="auto"
          >
            <path d="M0 0 L8 4 L0 8 z" fill="context-stroke" />
          </marker>
        </defs>

        {boxes.map((box, index) => (
          <g
            key={box.title}
            className={styles.box}
            data-last={index === 2 ? "" : undefined}
          >
            <rect x={box.x} y="15" width="170" height="90" rx="12" />
            <text x={box.x + 85} y="42" className={styles.title}>
              {box.title}
            </text>
            {box.lines.map((line, i) => (
              <text
                key={line}
                x={box.x + 85}
                y={68 + i * 18}
                className={styles.line}
              >
                {line}
              </text>
            ))}
          </g>
        ))}

        <line
          x1="190"
          y1="60"
          x2="253"
          y2="60"
          className={styles.arrow}
          markerEnd="url(#how-it-fits-arrow)"
        />
        <line
          x1="425"
          y1="60"
          x2="488"
          y2="60"
          className={styles.arrow}
          markerEnd="url(#how-it-fits-arrow)"
        />
      </svg>
    </figure>
  )
}
