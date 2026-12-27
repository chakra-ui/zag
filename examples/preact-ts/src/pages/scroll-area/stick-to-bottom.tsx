import { mergeProps, normalizeProps, useMachine } from "@zag-js/preact"
import * as scrollArea from "@zag-js/scroll-area"
import { useEffect, useId, useState } from "preact/hooks"
import { createChatMessage as createMessage } from "@zag-js/shared"
import { Toolbar } from "../../components/toolbar"
import { useStickToBottom } from "../../hooks/use-stick-to-bottom"
import "@styles/scroll-area.css"

export default function Page() {
  const [messages, setMessages] = useState(() => Array.from({ length: 20 }, (_, index) => createMessage(index + 1)))
  const [streaming, setStreaming] = useState(true)

  const service = useMachine(scrollArea.machine, { id: useId() })
  const api = scrollArea.connect(service, normalizeProps)

  const sticky = useStickToBottom()

  useEffect(() => {
    if (!streaming) return
    const timer = setInterval(() => {
      setMessages((prev) => [...prev, createMessage(prev[prev.length - 1].id + 1)])
    }, 800)
    return () => clearInterval(timer)
  }, [streaming])

  const loadOlder = () => {
    setMessages((prev) => [...Array.from({ length: 5 }, (_, index) => createMessage(prev[0].id - 5 + index)), ...prev])
  }

  return (
    <>
      <main className="scroll-area">
        <div style={{ display: "flex", gap: 8 }}>
          <button onClick={() => setStreaming((value) => !value)}>{streaming ? "Pause" : "Stream"}</button>
          <button onClick={loadOlder}>Load older</button>
        </div>
        <div {...mergeProps(api.getRootProps(), { style: { height: 320 } })}>
          <div {...api.getViewportProps()} ref={sticky.scrollerRef} data-following={sticky.following || undefined}>
            <div {...api.getContentProps()} ref={sticky.contentRef}>
              {messages.map((message) => (
                <p key={message.id} data-testid="message">
                  <strong>{message.author}</strong> {message.text}
                </p>
              ))}
            </div>
          </div>
          {api.hasOverflowY && (
            <div {...api.getScrollbarProps({ orientation: "vertical" })}>
              <div {...api.getThumbProps({ orientation: "vertical" })} />
            </div>
          )}
          {sticky.unseen && (
            <button
              style={{ position: "absolute", bottom: 12, left: "50%", translate: "-50% 0" }}
              onClick={() => sticky.scrollToBottom({ behavior: "smooth" })}
            >
              Jump to latest
            </button>
          )}
        </div>
      </main>

      <Toolbar>
        <pre>
          {JSON.stringify({ following: sticky.following, atBottom: sticky.atBottom, unseen: sticky.unseen }, null, 2)}
        </pre>
      </Toolbar>
    </>
  )
}
