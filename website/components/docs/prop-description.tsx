import { Fragment } from "react"
import * as styles from "./prop-table.css"

/** Renders a JSDoc description: paragraphs, `-` lists and inline code */
export function PropDescription(props: { text: string }) {
  const blocks = props.text.trim().split(/\n\s*\n/)
  return (
    <div className={styles.description}>
      {blocks.map((block, index) => {
        const lines = block.split("\n")
        const isList = lines.every((line) => line.trimStart().startsWith("- "))
        if (isList) {
          return (
            <ul key={index}>
              {lines.map((line, i) => (
                <li key={i}>{renderInline(line.trimStart().slice(2))}</li>
              ))}
            </ul>
          )
        }
        return <p key={index}>{renderInline(lines.join(" "))}</p>
      })}
    </div>
  )
}

export function renderInline(text: string) {
  // odd parts sat between backticks
  return text.split("`").map((part, index) =>
    index % 2 === 1 ? (
      <code key={index} className={styles.inlineCode}>
        {part}
      </code>
    ) : (
      <Fragment key={index}>{part}</Fragment>
    ),
  )
}
