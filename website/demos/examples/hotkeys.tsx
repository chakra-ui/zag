import {
  createHotkeyRecorder,
  createHotkeyStore,
  formatHotkey,
  isHotkeyEqual,
  type HotkeyRecorder,
} from "@zag-js/hotkeys"
import { useEffect, useRef, useState } from "react"
import styles from "../../styles/machines/hotkeys.module.css"
import { Button, Controls, Log, Logs, Stack } from "./shared"

interface Command {
  id: string
  label: string
  hotkey: string | null
}

const defaultCommands: Command[] = [
  { id: "create", label: "Create issue", hotkey: "C" },
  { id: "assign", label: "Assign to me", hotkey: "Shift+A" },
  { id: "inbox", label: "Go to inbox", hotkey: "G > I" },
]

export function HotkeysRecorder() {
  const panelRef = useRef<HTMLDivElement>(null)
  const recorderRef = useRef<HotkeyRecorder>(undefined)
  const [commands, setCommands] = useState(defaultCommands)
  const [recordingId, setRecordingId] = useState<string | null>(null)
  const [preview, setPreview] = useState("")
  const [conflict, setConflict] = useState("")
  const [ran, setRan] = useState<{ label: string; times: number }>()

  // The panel is the target, so the shortcuts don't take over the page
  useEffect(() => {
    const store = createHotkeyStore()
    for (const { id, label, hotkey } of commands) {
      if (!hotkey) continue
      store.register({
        id,
        hotkey,
        action() {
          setRan((prev) => ({
            label,
            times: prev?.label === label ? prev.times + 1 : 1,
          }))
        },
        options: { preventDefault: true },
      })
    }
    store.init({ target: panelRef.current! })
    return () => store.destroy()
  }, [commands])

  useEffect(() => () => recorderRef.current?.destroy(), [])

  function setHotkey(id: string, hotkey: string | null) {
    setCommands((prev) =>
      prev.map((command) =>
        command.id === id ? { ...command, hotkey } : command,
      ),
    )
  }

  function record(id: string) {
    recorderRef.current?.destroy()
    setConflict("")
    setPreview("")
    setRecordingId(id)

    const recorder = createHotkeyRecorder({
      target: document,
      onRecord({ value, display }) {
        setRecordingId(null)
        const taken = commands.find(
          (command) =>
            command.id !== id &&
            command.hotkey &&
            isHotkeyEqual(command.hotkey, value),
        )
        if (taken) setConflict(`${display} already runs “${taken.label}”`)
        else setHotkey(id, value)
      },
      onCancel() {
        setRecordingId(null)
      },
      onClear() {
        setRecordingId(null)
        setHotkey(id, null)
      },
    })
    recorder.subscribe((state) => setPreview(state.value?.display ?? ""))
    recorder.start()
    recorderRef.current = recorder
  }

  return (
    <Stack align="center">
      <div
        ref={panelRef}
        role="group"
        aria-label="Keyboard shortcuts"
        tabIndex={-1}
        className={styles.Panel}
      >
        {commands.map((command) => {
          const recording = recordingId === command.id
          const keys = command.hotkey ? formatHotkey(command.hotkey) : "Not set"
          return (
            <div key={command.id} className={styles.Row}>
              <span>{command.label}</span>
              <button
                type="button"
                className={styles.Keys}
                data-recording={recording || undefined}
                aria-label={
                  recording
                    ? `Recording a shortcut for ${command.label}`
                    : `${command.label}: ${keys}. Change shortcut`
                }
                onClick={(event) => {
                  // Safari doesn't focus a clicked button
                  event.currentTarget.focus()
                  record(command.id)
                }}
                onBlur={() => recorderRef.current?.cancel()}
              >
                {recording ? preview || "Press keys…" : keys}
              </button>
            </div>
          )
        })}
      </div>
      <p className={styles.Hint} role="status" data-error={!!conflict}>
        {conflict ||
          (recordingId
            ? "Escape cancels, Backspace clears."
            : "Click a shortcut to change it, then press the new keys.")}
      </p>
      <Controls>
        <Button
          disabled={commands === defaultCommands}
          onClick={() => {
            setCommands(defaultCommands)
            setConflict("")
            setRan(undefined)
            panelRef.current?.focus()
          }}
        >
          Reset
        </Button>
      </Controls>
      <Logs>
        <Log label="ran" value={ran ? `${ran.label} ×${ran.times}` : "—"} />
      </Logs>
    </Stack>
  )
}

export const hotkeysExamples = {
  HotkeysRecorder,
}
