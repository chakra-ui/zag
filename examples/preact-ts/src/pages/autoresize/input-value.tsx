import { autoResizeInput } from "@zag-js/dom-query/auto-resize"
import { useEffect, useRef, useState } from "preact/hooks"
import "@styles/autoresize.css"

const withoutDigits = (value: string) => value.replace(/\d/g, "")

export default function Page() {
  const boardRef = useRef<HTMLInputElement>(null)
  const teamRef = useRef<HTMLInputElement>(null)
  const [board, setBoard] = useState("Roadmap")

  useEffect(() => autoResizeInput(boardRef.current), [])
  useEffect(() => autoResizeInput(teamRef.current), [])

  return (
    <main>
      <div className="autoresize-input-width">
        <label>
          <span>Board name</span>
          <input
            ref={boardRef}
            value={board}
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
            <input ref={teamRef} defaultValue="Design" spellcheck={false} />
          </label>
          <button type="reset">Reset</button>
        </form>
      </div>
    </main>
  )
}
