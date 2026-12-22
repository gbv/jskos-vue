# ItemSuggest

Input field to search and select an item (usually concept or concept scheme) from a list of search results. Shows a [LoadingIndicator](./LoadingIndicator) while waiting for results.

## Props

- `search(query, selectedTypeUris)` *async function* — custom search function that provides results in [OpenSearch Suggest Format](https://github.com/dewitt/opensearch/blob/master/mediawiki/Specifications/OpenSearch/Extensions/Suggestions/1.1/Draft%201.wiki):
  - `query` is the search string
  - `selectedTypeUris` is provided only when `types` is configured. Without
    type filtering, the function is called with `query` only.
- `options` *array, default `null`* — local JSKOS items to search if `search` is not set.
- `types` *array, default `null`* — optional JSKOS type resources shown as filters.
- `minChars` *number, default `1`* — minimum query length for local `options`.
- `placeholder` *string, default `"Type to search..."`* — placeholder string. `null` uses the default placeholder, an empty string clears it.

If both `search` and `options` are set, `search` is used.

Local JSKOS `options` use the shared
[content language selection](../utilities/useContentLanguage). Labels returned
by a remote `search` function are already strings and are displayed unchanged.

All available types are selected initially and reset when `types` changes. Local options match any selected type (OR). Remote filtering is delegated to the search provider. Deselecting all types returns no results.

## Methods

- `focus()` — focuses the input field
- `setQuery(newQuery, focus = false)` — sets the query (input field) to `newQuery`; optionally focuses the input field

## Events

- `select` is emitted when a search result is selected (either via click or enter). Parameter is an object with property `uri`.

## CSS classes

- `.jskos-vue-itemSuggest` — the component element
- `.jskos-vue-itemSuggest-loading` — 
- `.jskos-vue-itemSuggest-results` — 
- `.jskos-vue-itemSuggest-results-item` — 
- `.jskos-vue-itemSuggest-results-list` — 
- `.jskos-vue-itemSuggest-selected` — 
- `.jskos-vue-itemSuggest-typeFilter` — type filter disclosure
- `.jskos-vue-itemSuggest-typeOptions` — type checkbox group

## Examples

### Search with a custom search function

This example provides a custom search function (results come from local data in this case).

<script setup>
import { ItemSuggest } from "jskos-vue"
import { cdk } from "cocoda-sdk"
import { ref, onMounted } from "vue"

const registry = ref(null)
const bartocRegistry = ref(null)
onMounted(() => {
  registry.value = cdk.initializeRegistry({ provider: "ConceptApi", api: "https://coli-conc.gbv.de/api/" })
  bartocRegistry.value = cdk.initializeRegistry({ provider: "ConceptApi", api: "https://bartoc.org/api/" })
})
const scheme = { uri: "http://dewey.info/scheme/edition/e23/", license: [{ uri: "http://creativecommons.org/licenses/by-nc-nd/3.0/" }] }
</script>

::: sfc
<script setup>
import { ItemSuggest } from "jskos-vue"

// Custom data and search function
const data = [
  { "id": 1, "name": "Bulbasaur" },
  { "id": 2, "name": "Ivysaur" },
  { "id": 3, "name": "Venusaur" },
  { "id": 4, "name": "Charmander" },
  { "id": 5, "name": "Charmeleon" },
  { "id": 6, "name": "Charizard" },
  { "id": 7, "name": "Squirtle" },
  { "id": 8, "name": "Wartortle" },
  { "id": 9, "name": "Blastoise" },
  { "id": 10, "name": "Caterpie" },
  { "id": 11, "name": "Metapod" },
  { "id": 12, "name": "Butterfree" },
  { "id": 13, "name": "Weedle" },
  { "id": 14, "name": "Kakuna" },
  { "id": 15, "name": "Beedrill" },
  { "id": 16, "name": "Pidgey" },
  { "id": 17, "name": "Pidgeotto" },
  { "id": 18, "name": "Pidgeot" },
  { "id": 19, "name": "Rattata" },
  { "id": 20, "name": "Raticate" },
]
const searchPokemon = async (query) => {
  query = query.toLowerCase()
  const results = data.filter(entry => entry.name.toLowerCase().includes(query))
  // Convert to OpenSearch Suggest Format
  const result = [query]
  result[1] = results.map(r => r.name)
  result[2] = results.map(() => "")
  result[3] = results.map(r => `pokemon:${r.id}`)
  return result
}

</script>

<template>
<item-suggest :search="searchPokemon" />
</template>
:::

### Search local options

```vue
<item-suggest :options="languageOptions" />
```

### Filter local options by type

All three options contain "Berlin", so the checkboxes directly demonstrate
the type filter.

::: sfc
<script setup>
import { ref } from "vue"
import { ItemSuggest } from "jskos-vue"

const selectedUri = ref("")
const types = [
  {
    uri: "https://schema.org/Person",
    prefLabel: { en: "Person", de: "Person" },
  },
  {
    uri: "https://schema.org/Place",
    prefLabel: { en: "Place", de: "Ort" },
  },
  {
    uri: "https://schema.org/Organization",
    prefLabel: { en: "Organization", de: "Organisation" },
  },
]
const options = [
  {
    uri: "https://example.org/alexis",
    type: ["https://schema.org/Person"],
    prefLabel: { en: "Alexis Girard (Berlin)", de: "Alexis Girard (Berlin)" },
  },
  {
    uri: "https://example.org/berlin",
    type: ["https://schema.org/Place"],
    prefLabel: { en: "Berlin", de: "Berlin" },
  },
  {
    uri: "https://example.org/archive",
    type: ["https://schema.org/Organization"],
    prefLabel: { en: "Berlin municipal archive", de: "Stadtarchiv Berlin" },
  },
]
</script>

<template>
<item-suggest
  :options="options"
  :types="types"
  placeholder="Search for Berlin…"
  @select="selectedUri = $event.uri" />
<p>Selected URI: {{ selectedUri || "none" }}</p>
</template>
:::


### Search for concepts inside a concept scheme

This example uses the [coli-conc API](https://coli-conc.gbv.de/api/) via [cocoda-sdk](https://github.com/gbv/cocoda-sdk) to search 
for concepts inside the German Dewey Decimal Classification (DDC, licensed by [OCLC](https://www.oclc.org/) under CC BY-NC-ND 3.0).

<item-suggest
  :search="search => registry.suggest({ search, scheme })" />

```vue
<template>
  <item-suggest
    :search="search => registry.suggest({ search, scheme })" />
</template>

<script setup>
import { ItemSuggest, utils } from "jskos-vue"
import * as cdk from "cocoda-sdk"
import { ref, onMounted } from "vue"

const registry = ref(null)
onMounted(() => {
  registry.value = cdk.initializeRegistry({
    provider: "ConceptApi",
    api: "https://coli-conc.gbv.de/api/",
  })
})

const scheme = {
  uri: "http://dewey.info/scheme/edition/e23/",
  license: [
    {
      uri: "http://creativecommons.org/licenses/by-nc-nd/3.0/"
    }
  ],
}
</script>
```

### Search for schemes in BARTOC

This example uses the [BARTOC API](https://bartoc.org) via [cocoda-sdk](https://github.com/gbv/cocoda-sdk) to search for vocabularies.

<item-suggest :search="search => bartocRegistry.vocSuggest({ search })" />

```vue
<template>
  <item-suggest :search="search => bartocRegistry.vocSuggest({ search })" />
</template>

<script setup>
import { ItemSuggest, utils } from "jskos-vue"
import * as cdk from "cocoda-sdk"
import { ref, onMounted } from "vue"

const bartocRegistry = ref(null)
onMounted(() => {
  bartocRegistry.value = cdk.initializeRegistry({
    provider: "ConceptApi",
    api: "https://bartoc.org/api/",
  })
})
</script>
```
