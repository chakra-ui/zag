"use client"

import { autoresizeTextarea } from "@zag-js/dom-query/auto-resize"
import { useEffect, useRef } from "react"

const textareaStyle = {
  display: "block",
  width: "100%",
  boxSizing: "border-box",
  resize: "none",
  padding: 8,
  font: "16px/24px sans-serif",
} as const

export default function AutoresizeScroll() {
  const messageRef = useRef<HTMLTextAreaElement>(null)
  const notesRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => autoresizeTextarea(messageRef.current), [])
  useEffect(() => autoresizeTextarea(notesRef.current), [])

  return (
    <main>
      {/* No scroll anchoring, like Safari, so a lost scroll position stays lost */}
      <div role="region" aria-label="Scroll area" style={{ height: 400, overflowY: "auto", overflowAnchor: "none" }}>
        <div style={{ height: 300 }}>
          <textarea ref={notesRef} aria-label="Notes" rows={2} style={{ ...textareaStyle, maxHeight: "50%" }} />
        </div>
        <div style={{ height: 600, background: "#eee" }}>Tall content</div>
        <form>
          <textarea ref={messageRef} aria-label="Message" rows={2} style={textareaStyle} />
          <button type="reset">Reset</button>
        </form>
      </div>
    </main>
  )
}
