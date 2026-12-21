# ItemSelect

Pick [JSKOS items](https://gbv.github.io/jskos/#item) via:

- a typeahead dropdown (via [ItemSuggest](./ItemSuggest))
- optional hierarchy browsing (via [ConceptTree](./ConceptTree))

`ItemSelect` emits selection events. The application owns the selected items.
Combine it with [ItemSelected](./ItemSelected) to display and remove selected values.

## Props

- `options` *array, default `[]`* — local options (small static lists like languages).

- `search` *function* — remote search function in **OpenSearch Suggest** format (see [ItemSuggest](./ItemSuggest)).
  Default is based on `options` (if set) or on `registry.suggest` (if both `registry` and `scheme` are set).
  When `types` is configured, the function receives `(query, selectedTypeUris)`.

- `types` *array, default `null`* — optional JSKOS type resources forwarded to
  `ItemSuggest`. All types are selected initially and whenever this array changes.

- `selectedItems` *array, default `null`* — selected JSKOS items supplied by the application. Pass an array (including an empty array) to enable controlled selection.

- `itemNameOptions` *object, default `{}`* — props forwarded to [`ItemName`](./ItemName) for hierarchy items via `ConceptTree`, including `showNotation`.

- `resolve` *function* — optional async resolver to turn a selected **URI** into a full JSKOS item object  when it is not available in the internal suggestion cache. Default is based on `options` (if set) or on `registry.getConcepts` (if available).

- `minChars` *number, default `1`* — minimum query length before searching (applies to `options` and `search`).

- `registry` *object, default `null`* — Registry to load concepts from

- `scheme` *object, default `null`* — Concept Scheme to load concepts from. Must have field `uri` or `identifier` at least.

- `treeConcepts` *array* — top concepts for the `ConceptTree` browser below the input.  
  Default is loaded via `registry.getTop` if both `registry` and `scheme` are set.

- `placeholder` *string, default `"Search…"`* — 
 

### ConceptTree integration

- `treeConcepts` *array, default `[]`* — top concepts for the `ConceptTree` browser below the input.  
  default: `[]` (no tree is shown for empty array)

- `treeLoadNarrower` *function* — called when a tree node is opened; should load `narrower`.  
 

### Optional resolving

- `resolve` *function*
  optional async resolver to turn a selected **URI** into a full item object  
  when it is not available in the internal suggestion cache.  
  Signature: `async (uri) => item`

### UI

- `placeholder` *string, default `"Search…"`* — input placeholder.
  
See [concept loading of ConceptTree](./ConceptTree#concept-loading) for background information on `registry` and `scheme`.

## Slots

- Default slot — shown between the input and hierarchy in legacy mode, or below the controls and hierarchy in controlled mode.
- `selected` — shown above the search and hierarchy controls, for example to display `ItemSelected` tags.

## Events

- `select` — emitted when an item is picked (via typeahead or tree). Payload is usually a normalized item. If resolving is not possible, it may fall back to `{ uri }`.
- `deselect` — emitted in controlled mode when a suggestion or tree row has the same URI as an already selected item. Payload is the corresponding item from `selectedItems`.

## Behavior notes

Before emitting `select`, items are normalized:

- An explicit `__label` is kept. Otherwise local JSKOS labels use the shared
  [content language selection](../utilities/useContentLanguage).
- `prefLabel.und` is added for display. Existing labels are kept.
- `notation` is kept. If missing, `jskos-tools` tries to derive it from the item URI and scheme.

`ItemSuggest` emits only `{ uri }`. `ItemSelect` caches the current suggestion result set so it can emit
a full object when available. If the URI is not cached, `resolve(uri)` can provide the item.
Labels already returned by a remote OpenSearch Suggest service are preserved as provided by that service.
The application can pass `{ showNotation: !scheme.DISPLAY?.hideNotation }` as `itemNameOptions` to both `ItemSelect` and `ItemSelected`.

Type filtering follows the behavior described in [ItemSuggest](./ItemSuggest).

The hierarchy browser starts collapsed.

- With `selectedItems: null` (legacy mode), choosing a suggestion opens the hierarchy and navigates to the selected concept. Reopening the hierarchy synchronizes it again.
- With `selectedItems: []` or a populated array, selecting a new item emits `select`; selecting it again emits `deselect`. Selection leaves the hierarchy open or closed as it was. The application decides whether to keep one item or several.

The application updates its own array in response to these events. All selected URIs
are highlighted in the tree. Opening the hierarchy navigates to the first selected item
when its path is available. Collapsing the hierarchy or a branch leaves the selection
intact, and parent and child concepts can be selected independently.

## Methods

Via component ref (`ref="itemSelect"`):

- `focus` — focuses the internal `ItemSuggest` input.

## Layout

- `.jskos-vue-itemSelect`
- `.jskos-vue-itemSelect-tree`

See [ItemSuggest](./ItemSuggest) for styling of dropdown and [ConceptTree](./ConceptTree) for styling of tree.

## Examples

::: component-view
<script setup>
import ItemSelect from "../../src/components/ItemSelect.vue"
import ItemSelected from "../../src/components/ItemSelected.vue"
import ItemName from "../../src/components/ItemName.vue"
import { ref, reactive, computed, onMounted } from "vue"
import * as jskos from "jskos-tools"
import { cdk } from "cocoda-sdk"
// Local options with types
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
const typedOptions = [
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
const typedSelected = ref(null)
// Local options (languages)
const languageOptions = [
  { uri: "urn:lang:en", prefLabel: { en: "English" } },
  { uri: "urn:lang:de", prefLabel: { en: "German" } },
  { uri: "urn:lang:it", prefLabel: { en: "Italian" } },
]
const languageSelected = ref([])
function addUnique(listRef, item) {
  if (item?.uri && !listRef.some(i => i?.uri === item.uri)) {
    listRef.push(item)
  }
}
// Remote DDC example
const selected = ref([])
const registry = cdk.initializeRegistry({ provider: "ConceptApi", api: "https://coli-conc.gbv.de/api/" })
const scheme = { uri: "http://bartoc.org/en/node/241" }

// Controlled selection with a local hierarchy
const html = { uri: "urn:html", notation: ["HTML"], prefLabel: { en: "HTML" } }
const documentConcept = {
  uri: "urn:document",
  prefLabel: { en: "Document" },
  narrower: [html],
}
const hierarchy = [documentConcept]
const hierarchyOptions = [documentConcept, html]
const singleSelected = ref([html])
const multipleSelected = ref([])
// Simulate a display setting supplied by the consuming application.
const hierarchyScheme = reactive({ DISPLAY: { hideNotation: false } })
const hierarchyItemNameOptions = computed(() => ({
  showNotation: !hierarchyScheme.DISPLAY.hideNotation,
}))
</script>

<h3>Local options with type filter</h3>
<item-select
  :options="typedOptions"
  :types="types"
  placeholder="Select a Berlin item…"
  @select="typedSelected = $event" />
<p>
  Selected item:
  <item-name
    v-if="typedSelected"
    :item="typedSelected" />
  <span v-else>none</span>
</p>

<h3>Languages (local options)</h3>
<item-select
  :options="languageOptions"
  placeholder="Pick a language…"
  @select="(item) => addUnique(languageSelected, item)" />
<item-selected v-model="languageSelected" view="tags" />

<h3>DDC (remote, with tree)</h3>
<item-select
  placeholder="Search DDC…"
  :registry="registry"
  :scheme="scheme"
  @select="(item) => addUnique(selected, item)" >
  <item-selected v-model="selected" view="table" :orderable="true" />
</item-select>

<h3>Controlled single selection</h3>
<label>
  <input v-model="hierarchyScheme.DISPLAY.hideNotation" type="checkbox">
  Scheme DISPLAY.hideNotation
</label>
<item-select
  :options="hierarchyOptions"
  :tree-concepts="hierarchy"
  :selected-items="singleSelected"
  :item-name-options="hierarchyItemNameOptions"
  @select="singleSelected = [$event]"
  @deselect="singleSelected = []">
  <template #selected>
    <item-selected v-model="singleSelected" :item-name-options="hierarchyItemNameOptions" removable />
  </template>
</item-select>

<h3>Controlled multiple selection</h3>
<item-select
  :options="hierarchyOptions"
  :tree-concepts="hierarchy"
  :selected-items="multipleSelected"
  :item-name-options="hierarchyItemNameOptions"
  @select="multipleSelected.push($event)"
  @deselect="multipleSelected = multipleSelected.filter(item => item.uri !== $event.uri)">
  <template #selected>
    <item-selected v-model="multipleSelected" :item-name-options="hierarchyItemNameOptions" removable />
  </template>
</item-select>
:::
