"use client"

import * as editable from "@zag-js/editable"
import { normalizeProps, useMachine } from "@zag-js/react"
import { useId, useState } from "react"
import "@styles/editable.css"

const initialPeople = [
  { id: "1", name: "Ada Lovelace", role: "Engineering" },
  { id: "2", name: "Grace Hopper", role: "Platform" },
  { id: "3", name: "Alan Turing", role: "Research" },
]

export default function Page() {
  const [people, setPeople] = useState(initialPeople)
  const [activity, setActivity] = useState<string[]>([])
  const log = (entry: string) => setActivity((prev) => [entry, ...prev])
  const nameOf = (id: string) => people.find((person) => person.id === id)?.name ?? ""

  const service = useMachine(editable.machine, {
    id: useId(),
    activationMode: "dblclick",
    getValueText: nameOf,
    validate: ({ value, text }) =>
      text.trim() !== "" && !people.some((person) => person.id !== value && person.name === text.trim()),
    onCommit({ value, text }) {
      log(`Renamed ${nameOf(value)} to ${text.trim()}`)
      setPeople((prev) => prev.map((person) => (person.id === value ? { ...person, name: text.trim() } : person)))
    },
    onCancel: ({ value }) => log(`Kept ${nameOf(value)}`),
  })
  const api = editable.connect(service, normalizeProps)

  return (
    <main>
      <div className="editable-table-cells">
        <p className="hint">Double-click a name, or focus it and press Enter or F2, to rename it</p>
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Team</th>
            </tr>
          </thead>
          <tbody>
            {people.map((person) => (
              <tr key={person.id}>
                <td>
                  {api.isEditing(person.id) ? (
                    <input {...api.getInputProps()} aria-label={`Name of ${person.name}`} />
                  ) : (
                    <span {...api.getPreviewProps({ value: person.id })}>{person.name}</span>
                  )}
                </td>
                <td>{person.role}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <ol className="activity" aria-label="Activity" reversed>
          {activity.map((entry, index) => (
            <li key={activity.length - index}>{entry}</li>
          ))}
        </ol>
      </div>
    </main>
  )
}
