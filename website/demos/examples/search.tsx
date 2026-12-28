import {
  createFuzzySearch,
  getFuzzyMatchRanges,
  highlightRanges,
} from "@zag-js/utils/search"
import { useState } from "react"
import styles from "../../styles/machines/search.module.css"
import { Log, Logs, Stack } from "./shared"

interface Command {
  label: string
  keywords?: string[]
}

const commands: Command[] = [
  { label: "Toggle dark theme", keywords: ["appearance", "night"] },
  { label: "Open file" },
  { label: "Open settings", keywords: ["preferences", "options"] },
  { label: "Close all tabs" },
  { label: "Go to definition" },
  { label: "Rename symbol", keywords: ["refactor"] },
  { label: "Format document", keywords: ["prettify"] },
]

const fuzzy = createFuzzySearch<Command>({
  itemToString: (item) => item.label,
  itemToKeywords: (item) => item.keywords,
})

export function SearchFuzzy() {
  const [query, setQuery] = useState("theme dark")
  const results = fuzzy.search(commands, query)

  return (
    <Stack align="center">
      <div className={styles.Root}>
        <input
          type="search"
          className={styles.Input}
          aria-label="Search commands"
          placeholder="Try “of”, “preferences” or “fmt”"
          value={query}
          onChange={(event) => setQuery(event.currentTarget.value)}
        />
        <ul className={styles.List} aria-label="Commands">
          {results.map((item) => (
            <li key={item.label} className={styles.Item}>
              <Highlight text={item.label} query={query} />
              {item.keywords && (
                <span className={styles.Keywords}>
                  {item.keywords.join(", ")}
                </span>
              )}
            </li>
          ))}
          {results.length === 0 && (
            <li className={styles.Empty}>No commands match “{query}”</li>
          )}
        </ul>
      </div>
      <Logs>
        <Log label="matches" value={`${results.length}/${commands.length}`} />
      </Logs>
    </Stack>
  )
}

function Highlight(props: { text: string; query: string }) {
  const { text, query } = props
  const chunks = highlightRanges({
    text,
    ranges: getFuzzyMatchRanges(text, query),
  })
  return (
    <span>
      {chunks.map((chunk, index) =>
        chunk.match ? (
          <mark key={index} className={styles.Match}>
            {chunk.text}
          </mark>
        ) : (
          chunk.text
        ),
      )}
    </span>
  )
}

export const searchExamples = {
  SearchFuzzy,
}
