<script lang="ts">
  import Toolbar from "#lib/components/toolbar.svelte"
  import { useStickToBottom } from "#lib/use-stick-to-bottom.svelte"
  import * as scrollArea from "@zag-js/scroll-area"
  import { createChatMessage as createMessage } from "@zag-js/shared"
  import { mergeProps, normalizeProps, useMachine } from "@zag-js/svelte"
  import "@styles/scroll-area.css"

  let messages = $state(Array.from({ length: 20 }, (_, index) => createMessage(index + 1)))
  let streaming = $state(true)

  const id = $props.id()
  const service = useMachine(scrollArea.machine, { id })
  const api = $derived(scrollArea.connect(service, normalizeProps))

  let viewportEl = $state<HTMLElement | null>(null)
  let contentEl = $state<HTMLElement | null>(null)
  const sticky = useStickToBottom(() => ({ scroller: viewportEl, content: contentEl }))

  $effect(() => {
    if (!streaming) return
    const timer = setInterval(() => {
      messages = [...messages, createMessage(messages[messages.length - 1].id + 1)]
    }, 800)
    return () => clearInterval(timer)
  })

  function loadOlder() {
    const first = messages[0].id
    messages = [...Array.from({ length: 5 }, (_, index) => createMessage(first - 5 + index)), ...messages]
  }
</script>

<main class="scroll-area">
  <div style="display: flex; gap: 8px">
    <button onclick={() => (streaming = !streaming)}>{streaming ? "Pause" : "Stream"}</button>
    <button onclick={loadOlder}>Load older</button>
  </div>
  <div {...mergeProps(api.getRootProps(), { style: { height: "320px" } })}>
    <div bind:this={viewportEl} {...api.getViewportProps()} data-following={sticky.following || undefined}>
      <div bind:this={contentEl} {...api.getContentProps()}>
        {#each messages as message (message.id)}
          <p data-testid="message"><strong>{message.author}</strong> {message.text}</p>
        {/each}
      </div>
    </div>
    {#if api.hasOverflowY}
      <div {...api.getScrollbarProps({ orientation: "vertical" })}>
        <div {...api.getThumbProps({ orientation: "vertical" })}></div>
      </div>
    {/if}
    {#if sticky.unseen}
      <button
        style="position: absolute; bottom: 12px; left: 50%; translate: -50% 0"
        onclick={() => sticky.scrollToBottom({ behavior: "smooth" })}
      >
        Jump to latest
      </button>
    {/if}
  </div>
</main>

<Toolbar>
  <pre>{JSON.stringify(
      { following: sticky.following, atBottom: sticky.atBottom, unseen: sticky.unseen },
      null,
      2,
    )}</pre>
</Toolbar>
