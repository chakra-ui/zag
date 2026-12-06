import { createSignal, For, Show, createTrackedEffect } from "solid-js"
import { NumberFlow } from "~/components/number-flow"
import "@styles/number-flow.css"

const START = 90 * 60

const twoDigits = { minimumIntegerDigits: 2 }

export default function Page() {
  const [seconds, setSeconds] = createSignal(START)
  const [running, setRunning] = createSignal(true)

  createTrackedEffect(() => {
    if (!running()) return
    const id = setInterval(() => setSeconds((s) => Math.max(0, s - 1)), 1000)
    return () => clearInterval(id)
  })

  const units = () => [
    { label: "Hours", value: Math.floor(seconds() / 3600) },
    { label: "Minutes", value: Math.floor((seconds() % 3600) / 60) },
    { label: "Seconds", value: seconds() % 60 },
  ]

  return (
    <main class="number-flow">
      <div class="nf-countdown" role="timer">
        <For keyed={false} each={units()}>
          {(unit, index) => (
            <div class="hstack gap-1 items-start">
              <Show when={index > 0}>
                <span class="nf-colon">:</span>
              </Show>
              <div class="nf-unit">
                {/* decreasing: digits always roll down, like a clock counting down */}
                <NumberFlow value={unit().value} formatOptions={twoDigits} spinMode="decreasing" />
                <small>{unit().label}</small>
              </div>
            </div>
          )}
        </For>
      </div>

      <div class="hstack">
        <button onClick={() => setRunning((r) => !r)}>{running() ? "Pause" : "Start"}</button>
        <button onClick={() => setSeconds(START)}>Reset</button>
      </div>
    </main>
  )
}
