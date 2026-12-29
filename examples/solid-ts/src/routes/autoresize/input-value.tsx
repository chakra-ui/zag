import { autoResizeInput } from "@zag-js/dom-query/auto-resize"
import { createSignal, onSettled } from "solid-js"
import "@styles/autoresize.css"

const withoutDigits = (value: string) => value.replace(/\d/g, "")

export default function Page() {
  let boardRef: HTMLInputElement | undefined
  let teamRef: HTMLInputElement | undefined
  const [board, setBoard] = createSignal("Roadmap")

  onSettled(() => {
    const cleanups = [autoResizeInput(boardRef ?? null), autoResizeInput(teamRef ?? null)]
    return () => cleanups.forEach((cleanup) => cleanup?.())
  })

  return (
    <main>
      <div class="autoresize-input-width">
        <label>
          <span>Board name</span>
          <input
            ref={boardRef}
            value={board()}
            onInput={(event) => {
              const next = withoutDigits(event.currentTarget.value)
              event.currentTarget.value = next
              setBoard(next)
            }}
            spellcheck={false}
          />
        </label>
        <button onClick={() => setBoard("Roadmap for the whole team")}>Suggest a name</button>
        <button onClick={() => setBoard("")}>Clear</button>

        <form>
          <label>
            <span>Team name</span>
            <input ref={teamRef} value="Design" spellcheck={false} />
          </label>
          <button type="reset">Reset</button>
        </form>
      </div>
    </main>
  )
}
