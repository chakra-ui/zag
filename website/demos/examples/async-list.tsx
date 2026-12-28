import * as asyncList from "@zag-js/async-list"
import { useMachine } from "@zag-js/react"
import { useRef, useState } from "react"
import { LuArrowDown, LuArrowUp, LuArrowUpDown } from "react-icons/lu"
import styles from "../../styles/machines/async-list.module.css"
import { Button, Controls, Log, Logs, Stack } from "./shared"

interface Person {
  name: string
  team: string
  commits: number
}

type Sorting = asyncList.SortDescriptor<Person>

const people: Person[] = [
  { name: "Ana Silva", team: "Design", commits: 42 },
  { name: "Ben Okafor", team: "Platform", commits: 172 },
  { name: "Chloe Martin", team: "Web", commits: 96 },
  { name: "Daniel Kim", team: "Platform", commits: 8 },
  { name: "Elif Demir", team: "Web", commits: 131 },
  { name: "Farah Aziz", team: "Design", commits: 57 },
]

const columns = [
  { key: "name", label: "Name" },
  { key: "team", label: "Team" },
  { key: "commits", label: "Commits" },
] as const

// Stands in for your API: slow, and it stops when the list aborts the request
function fetchPeople(filter: string, signal: AbortSignal | undefined) {
  return new Promise<Person[]>((resolve, reject) => {
    const timer = setTimeout(() => {
      const query = filter.trim().toLowerCase()
      resolve(
        people.filter((person) => person.name.toLowerCase().includes(query)),
      )
    }, 800)
    signal?.addEventListener("abort", () => {
      clearTimeout(timer)
      reject(new DOMException("Aborted", "AbortError"))
    })
  })
}

function sortPeople(items: Person[], sorting: Sorting | undefined) {
  if (!sorting) return items
  const { column, direction } = sorting
  const sorted = items.slice().sort((a, b) =>
    String(a[column]).localeCompare(String(b[column]), "en", {
      numeric: true,
    }),
  )
  return direction === "descending" ? sorted.reverse() : sorted
}

export function AsyncListPeople() {
  const failNext = useRef(false)
  const [requests, setRequests] = useState({ sent: 0, aborted: 0 })

  const service = useMachine(
    asyncList.machine as asyncList.Machine<Person, string, Sorting>,
    {
      autoReload: true,
      initialFilter: "",
      keepPreviousItems: true,
      async load({ signal, filter, sorting }) {
        setRequests((prev) => ({ ...prev, sent: prev.sent + 1 }))
        const fail = failNext.current
        failNext.current = false
        const items = await fetchPeople(filter, signal).catch((error) => {
          setRequests((prev) => ({ ...prev, aborted: prev.aborted + 1 }))
          throw error
        })
        if (fail) throw new Error("The server didn’t respond")
        return { items: sortPeople(items, sorting) }
      },
      sort({ items, sorting }) {
        return { items: sortPeople(items, sorting) }
      },
    },
  )
  const api = asyncList.connect(service)

  function toggleSort(column: keyof Person) {
    api.setSorting((prev) => ({
      column,
      direction:
        prev?.column === column && prev.direction === "ascending"
          ? "descending"
          : "ascending",
    }))
  }

  return (
    <Stack align="center">
      <div className={styles.Root}>
        <input
          type="search"
          className={styles.Input}
          aria-label="Filter people"
          placeholder="Filter by name…"
          onChange={(event) => api.setFilter(event.currentTarget.value)}
        />
        <div className={styles.Body} aria-busy={api.isLoading}>
          {api.error ? (
            <div role="alert" className={styles.Status}>
              {api.error.message}
              <Button onClick={() => api.reload()}>Try again</Button>
            </div>
          ) : (
            <table className={styles.Table}>
              <thead>
                <tr>
                  {columns.map(({ key, label }) => {
                    const direction =
                      api.sorting?.column === key
                        ? api.sorting.direction
                        : undefined
                    return (
                      <th
                        key={key}
                        aria-sort={direction ?? "none"}
                        data-column={key}
                      >
                        <button
                          type="button"
                          className={styles.Sort}
                          onClick={() => toggleSort(key)}
                        >
                          {label}
                          <SortIcon direction={direction} />
                        </button>
                      </th>
                    )
                  })}
                </tr>
              </thead>
              <tbody>
                {api.items.map((person) => (
                  <tr key={person.name}>
                    <td>{person.name}</td>
                    <td>{person.team}</td>
                    <td data-column="commits">{person.commits}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          {!api.error && api.isEmpty && (
            <div role="status" className={styles.Status}>
              {api.isLoading ? "Loading people…" : "Nobody matches"}
            </div>
          )}
        </div>
      </div>
      <Controls>
        <Button onClick={() => api.reload()}>Reload</Button>
        <Button
          onClick={() => {
            failNext.current = true
            api.reload()
          }}
        >
          Reload and fail
        </Button>
      </Controls>
      <Logs>
        <Log label="isLoading" value={String(api.isLoading)} />
        <Log
          label="requests"
          value={`${requests.sent} sent, ${requests.aborted} aborted`}
        />
      </Logs>
    </Stack>
  )
}

function SortIcon(props: { direction: asyncList.SortDirection | undefined }) {
  if (props.direction === "ascending") return <LuArrowUp aria-hidden />
  if (props.direction === "descending") return <LuArrowDown aria-hidden />
  return <LuArrowUpDown aria-hidden />
}

export const asyncListExamples = {
  AsyncListPeople,
}
