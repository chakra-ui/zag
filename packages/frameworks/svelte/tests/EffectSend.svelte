<script lang="ts">
  import { useMachine } from "../src"

  interface EffectSendProps {
    machine: any
    event: any
    contextKey: string
    onReady?: (service: any) => void
  }

  let { machine, event, contextKey, onReady }: EffectSendProps = $props()

  // svelte-ignore state_referenced_locally
  const service = useMachine<any>(machine, () => ({}))

  // svelte-ignore state_referenced_locally
  onReady?.(service)

  let fired = $state(false)

  export function fire() {
    fired = true
  }

  // Sends from a user effect, like `api.setOpen(open)` inside `$effect`
  $effect(() => {
    if (fired) service.send(event)
  })
</script>

<output>{String(service.context.get(contextKey))}</output>
