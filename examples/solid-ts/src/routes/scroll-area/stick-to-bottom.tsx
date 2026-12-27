import * as scrollArea from "@zag-js/scroll-area"
import { createChatMessage as createMessage } from "@zag-js/shared"
import { mergeProps, normalizeProps, useMachine } from "@zag-js/solid"
import { createMemo, createSignal, createTrackedEffect, createUniqueId, For, Show } from "solid-js"
import { Toolbar } from "../../components/toolbar"
import { useStickToBottom } from "../../hooks/use-stick-to-bottom"
import "@styles/scroll-area.css"

export default function Page() {
  const [messages, setMessages] = createSignal(Array.from({ length: 20 }, (_, index) => createMessage(index + 1)))
  const [streaming, setStreaming] = createSignal(true)

  const service = useMachine(scrollArea.machine, { id: createUniqueId() })
  const api = createMemo(() => scrollArea.connect(service, normalizeProps))

  const sticky = useStickToBottom()

  createTrackedEffect(() => {
    if (!streaming()) return
    const timer = setInterval(() => {
      setMessages((prev) => [...prev, createMessage(prev[prev.length - 1].id + 1)])
    }, 800)
    return () => clearInterval(timer)
  })

  const loadOlder = () => {
    setMessages((prev) => [...Array.from({ length: 5 }, (_, index) => createMessage(prev[0].id - 5 + index)), ...prev])
  }

  return (
    <>
      <main class="scroll-area">
        <div style={{ display: "flex", gap: "8px" }}>
          <button onClick={() => setStreaming((value) => !value)}>{streaming() ? "Pause" : "Stream"}</button>
          <button onClick={loadOlder}>Load older</button>
        </div>
        <div {...mergeProps(() => api().getRootProps(), { style: { height: "320px" } })}>
          <div
            ref={sticky.scrollerRef}
            {...api().getViewportProps()}
            data-following={sticky.details().following || undefined}
          >
            <div ref={sticky.contentRef} {...api().getContentProps()}>
              <For each={messages()}>
                {(message) => (
                  <p data-testid="message">
                    <strong>{message.author}</strong> {message.text}
                  </p>
                )}
              </For>
            </div>
          </div>
          <Show when={api().hasOverflowY}>
            <div {...api().getScrollbarProps({ orientation: "vertical" })}>
              <div {...api().getThumbProps({ orientation: "vertical" })} />
            </div>
          </Show>
          <Show when={sticky.details().unseen}>
            <button
              style={{ position: "absolute", bottom: "12px", left: "50%", translate: "-50% 0" }}
              onClick={() => sticky.scrollToBottom({ behavior: "smooth" })}
            >
              Jump to latest
            </button>
          </Show>
        </div>
      </main>

      <Toolbar>
        <pre>{JSON.stringify(sticky.details(), null, 2)}</pre>
      </Toolbar>
    </>
  )
}
