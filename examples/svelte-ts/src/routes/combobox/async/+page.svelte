<script lang="ts">
  import * as asyncList from "@zag-js/async-list"
  import * as combobox from "@zag-js/combobox"
  import { normalizeProps, useMachine } from "@zag-js/svelte"

  interface Item {
    name: string
    url: string
  }

  let selected = $state.raw<string[]>([])

  const listService = useMachine(asyncList.machine as asyncList.Machine<Item, string>, {
    autoReload: true,
    async load({ signal, filterText }) {
      const response = await fetch(`https://swapi.py4e.com/api/people/?search=${filterText ?? ""}`, { signal })
      const data = await response.json()
      return {
        items: data.results ?? [],
        cursor: data.next ?? null,
      }
    },
  })

  const list = $derived(asyncList.connect(listService))

  const collection = $derived(
    combobox.collection({
      items: list.items,
      itemToValue: (item) => item.name,
      itemToString: (item) => item.name,
    }),
  )

  const id = $props.id()
  const service = useMachine(
    combobox.machine as combobox.Machine<Item>,
    (): Partial<combobox.Props<Item>> => ({
      id,
      collection,
      loading: list.loading,
      placeholder: "Search people...",
      onInputValueChange({ inputValue }) {
        list.setFilterText(inputValue)
      },
      onValueChange({ value }) {
        selected = value
      },
    }),
  )

  const api = $derived(combobox.connect(service, normalizeProps))
</script>

<main class="combobox" style="padding: 2rem">
  <div style="display: flex; flex-direction: column; gap: 1rem; max-width: 360px">
    <div data-testid="selected-value" style="font-size: 0.875rem">
      <strong>Selected:</strong>
      {selected.join(", ")}
    </div>

    <div {...api.getRootProps()}>
      <!-- svelte-ignore a11y_label_has_associated_control -->
      <label {...api.getLabelProps()}>Search Star Wars characters</label>
      <div {...api.getControlProps()} style="display: flex; margin-top: 4px">
        <input data-testid="input" {...api.getInputProps()} style="flex: 1; padding: 8px 12px" />
        <button data-testid="trigger" {...api.getTriggerProps()} style="padding: 8px"> ▼ </button>
      </div>
    </div>

    {#if list.loading}
      <div data-testid="loading" style="font-size: 0.875rem">Loading...</div>
    {/if}

    <div {...api.getPositionerProps()}>
      {#if api.collection.items.length > 0}
        <ul data-testid="combobox-content" {...api.getContentProps()} style="list-style: none; padding: 4px">
          {#each api.collection.items as item (item.name)}
            <li data-testid={`item-${item.name}`} {...api.getItemProps({ item })} style="padding: 8px 12px">
              {item.name}
            </li>
          {/each}
        </ul>
      {/if}
    </div>
  </div>
</main>
