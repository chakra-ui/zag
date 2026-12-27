<script setup lang="ts">
import { locationData, type LocationNode } from "@zag-js/shared"
import "@styles/select.css"

const country = ref<string | null>(null)
const region = ref<string | null>(null)
const city = ref<string | null>(null)

const getChildren = (nodes: LocationNode[], value: string | null) =>
  nodes.find((node) => node.value === value)?.children ?? []

const regions = computed(() => getChildren(locationData, country.value))
const cities = computed(() => getChildren(regions.value, region.value))

const setCountry = (value: string | null) => {
  country.value = value
  region.value = null
  city.value = null
}

const setRegion = (value: string | null) => {
  region.value = value
  city.value = null
}
</script>

<template>
  <main class="select">
    <form style="display: flex; flex-direction: column; gap: 16px">
      <SelectDependentLocation
        label="Country"
        name="country"
        :items="locationData"
        :value="country"
        @value-change="setCountry"
      />
      <SelectDependentLocation
        label="Region"
        name="region"
        :items="regions"
        :value="region"
        @value-change="setRegion"
      />
      <SelectDependentLocation label="City" name="city" :items="cities" :value="city" @value-change="city = $event" />
    </form>
  </main>
</template>
