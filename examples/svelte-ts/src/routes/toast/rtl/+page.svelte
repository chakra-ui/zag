<script lang="ts">
  import Portal from "#lib/components/portal.svelte"
  import ToastItem from "#lib/components/toast-item.svelte"
  import { normalizeProps, useMachine } from "@zag-js/svelte"
  import * as toast from "@zag-js/toast"
  import "@styles/toast.css"

  const startToaster = toast.createStore({ placement: "bottom-start", duration: Infinity })
  const endToaster = toast.createStore({ placement: "bottom-end", duration: Infinity })

  const message = { title: "تم الحفظ", description: "تم حفظ التغييرات بنجاح" }
  let dir = $state<"ltr" | "rtl">("rtl")

  const uid = $props.id()
  const startService = useMachine(toast.group.machine, () => ({ id: `${uid}-start`, store: startToaster, dir }))
  const startApi = $derived(toast.group.connect(startService, normalizeProps))

  const endService = useMachine(toast.group.machine, () => ({ id: `${uid}-end`, store: endToaster, dir }))
  const endApi = $derived(toast.group.connect(endService, normalizeProps))
</script>

<main {dir}>
  <label>
    <input type="checkbox" checked={dir === "rtl"} onchange={(e) => (dir = e.currentTarget.checked ? "rtl" : "ltr")} />
    RTL
  </label>
  <div class="hstack">
    <button onclick={() => startToaster.create(message)}>Show at start</button>
    <button onclick={() => endToaster.create(message)}>Show at end</button>
  </div>
  <Portal>
    <div {...startApi.getGroupProps()}>
      {#each startApi.getToasts() as actor, index (actor.id)}
        <ToastItem {actor} {index} parent={startService} />
      {/each}
    </div>
  </Portal>
  <Portal>
    <div {...endApi.getGroupProps()}>
      {#each endApi.getToasts() as actor, index (actor.id)}
        <ToastItem {actor} {index} parent={endService} />
      {/each}
    </div>
  </Portal>
</main>
