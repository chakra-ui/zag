import type { Note } from "../types"

export function lineAt(text: string, offset: number): number {
  let line = 1
  for (let i = 0; i < offset && i < text.length; i++) {
    if (text.charCodeAt(i) === 10) line++
  }
  return line
}

/** Drops repeated notes on the same line and sorts by line, keeping insertion order within a line */
export function dedupeNotes(notes: Note[]): Note[] {
  const seen = new Set<string>()

  const unique = notes.filter((note) => {
    const key = `${note.line}:${note.message}`
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })

  return unique.sort((a, b) => a.line - b.line)
}

export function formatNotes(file: string, notes: Note[]): string[] {
  return notes.map((note) => `  ${file}:${note.line}  ${note.message}`)
}
