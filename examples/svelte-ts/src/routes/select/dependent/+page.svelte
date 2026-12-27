<script lang="ts">
  import LocationSelect from "#lib/components/select-dependent-location.svelte"
  import { locationData, type LocationNode } from "@zag-js/shared"
  import "@styles/select.css"

  let country = $state<string | null>(null)
  let region = $state<string | null>(null)
  let city = $state<string | null>(null)

  const getChildren = (nodes: LocationNode[], value: string | null) =>
    nodes.find((node) => node.value === value)?.children ?? []

  const regions = $derived(getChildren(locationData, country))
  const cities = $derived(getChildren(regions, region))
</script>

<main class="select">
  <form style="display: flex; flex-direction: column; gap: 16px">
    <LocationSelect
      label="Country"
      name="country"
      items={locationData}
      value={country}
      onValueChange={(value) => {
        country = value
        region = null
        city = null
      }}
    />
    <LocationSelect
      label="Region"
      name="region"
      items={regions}
      value={region}
      onValueChange={(value) => {
        region = value
        city = null
      }}
    />
    <LocationSelect label="City" name="city" items={cities} value={city} onValueChange={(value) => (city = value)} />
  </form>
</main>
