<template>
  <item-list
    ref="itemList"
    v-bind="itemListOptions"
    :class="{
      'jskos-vue-conceptTree': true,
      'jskos-vue-conceptTree-noHierarchy': !hierarchy,
    }"
    :items="items"
    item-property="concept"
    :highlight-by-uri="itemListOptions.highlightByUri ?? (modelValue?.uri ? { [modelValue.uri]: true } : {})"
    @select="$emit('select', $event); $emit('update:modelValue', $event.item)">
    <template #beforeItem="{ item }">
      <!-- Use divs for depth spacers so we can have visual lines for the hierarchy -->
      <div
        v-for="n in item.depth"
        :key="n"
        class="jskos-vue-conceptTree-depthSpacer" />
      <!-- Show arrow for concepts with narrower concepts -->
      <div
        v-if="hierarchy"
        class="jskos-vue-conceptTree-arrow"
        @click.stop="toggle(item.concept)">
        <arrow
          v-if="item.concept && item.concept.narrower && item.concept.narrower.length !== 0"
          :direction="isOpen[item.concept.uri] ? 'down' : 'right'"
          :clickable="true" />
      </div>
      <!-- Slot for additional content before item -->
      <slot
        name="beforeItem"
        :item="item.concept" />
    </template>
    <template #afterItem="{ item }">
      <!-- Slot for additional content after item -->
      <slot
        name="afterItem"
        :item="item.concept" />
    </template>
    <template #beforeList>
      <slot name="beforeList" />
    </template>
    <template #afterList>
      <slot name="afterList" />
    </template>
  </item-list>
</template>

<script setup>
import { computed, reactive, nextTick, ref, watch, useTemplateRef } from "vue"
import * as jskos from "jskos-tools"
import ItemList from "./ItemList.vue"
import Arrow from "./Arrow.vue"
import "../shared.css"

defineOptions({ name: "ConceptTree" })

const props = defineProps({
  // v-model value is the selected concept, marked specifically
  modelValue: {
    type: Object,
    default: null,
  },
  // array of concepts to be displayed
  concepts: {
    type: Array,
    default: null,
  },
  // whether to display concept hierarchy (via narrower concepts)
  hierarchy: {
    type: Boolean,
    default: true,
  },
  // options to be passed along to ItemList component
  itemListOptions: {
    type: Object,
    default: () => ({}),
  },
  // load concepts via registry object
  registry: {
    type: Object,
    default: null,
  },
  // load concepts from this concept scheme
  scheme: {
    type: Object,
    default: null,
  },
})

const registry = computed(() => {
  if (!props.registry) {
    const top0 = props.concepts?.[0]
    return top0?._registry || top0?.inScheme?.[0]?._registry
  }
  return props.registry
})

const loadedConcepts = ref([])

watch(
  () => props.concepts,
  (value) => {
    loadedConcepts.value = value || []
  },
  { immediate: true },
)

const getTop = async () => {
  if (props.concepts?.length) {
    return loadedConcepts.value
  }
  if (registry.value?.getTop && props.scheme?.uri && !props.concepts) {
    loadedConcepts.value = jskos.sortConcepts(
      await registry.value.getTop({ scheme: props.scheme }),
    )
  }
  return loadedConcepts.value
}

async function ensureTopConcepts() {
  if (loadedConcepts.value?.length) {
    return loadedConcepts.value
  }
  return await getTop()
}

watch(() => props.registry, getTop)
watch(() => props.scheme, getTop, { immediate: true })

const emit = defineEmits(["select", "open", "close", "update:modelValue"])

const itemListRef = useTemplateRef("itemList")

// reactive object of concept URIs to open status values
const isOpen = reactive({})

// recursively get all children (narrower) items for a concept, depending on open status
const getChildrenItems = (item) => {
  let out = []
  let concept = item.concept
  let depth = item.depth + 1
  
  if (concept && isOpen[concept.uri]) {
    for (const child of concept.narrower || []) {
      const row = {
        concept: child,
        depth,
        isSelected: jskos.compare(props.modelValue, child),
      }
      out.push(row)
      out = out.concat(getChildrenItems(row))
    }
  }
  return out
}

// convert list of concepts into items with concept, depth, and isSelected
const items = computed(() => {
  let out = []
  for (const concept of loadedConcepts.value) {
    const row = {
      concept,
      depth: 0,
      isSelected: jskos.compare(props.modelValue, concept),
    }
    out.push(row)
    if (props.hierarchy) {
      out = out.concat(getChildrenItems(row))
    }
  }
  return out
})

// Load children of a concept if needed and possible
const getNarrower = async (concept) => {
  if (concept.narrower && !concept.narrower.includes(null)) {
    return
  }

  if (registry.value?.getNarrower) {
    concept.narrower = jskos.sortConcepts(
      await registry.value.getNarrower({ concept }),
    )
    return
  }
}

const open = async concept => {
  isOpen[concept.uri] = true
  // a certain concept's narrower concepts were opened
  emit("open", concept)
  await getNarrower(concept)
}
const close = (concept) => {
  if (!isOpen[concept.uri]) {
    return
  }
  
  // Prevent closing if selected concept is child
  let current = props.modelValue?.uri, initial = current
  while (current) {
    const currentConcept = items.value.find(i => jskos.compare(i.concept, { uri: current }))?.concept
    if (current !== initial && jskos.compare(currentConcept, concept)) {
      return
    }
    current = (currentConcept?.ancestors?.[0] || currentConcept?.broader?.[0])?.uri
  }
  delete isOpen[concept.uri]
  // a certain concept's narrower concepts were closed
  emit("close", concept)
}
const toggle = (concept) => {
  if (isOpen[concept.uri]) {
    close(concept)
  } else {
    open (concept)
  }
}
const collapse = () => {
  for (let uri in isOpen) {
    close({ uri })
  }
}

// --- methods that proxy to ItemList ---
function isUriInView(...args) {
  return itemListRef.value?.isUriInView?.(...args)
}

function scrollToUri(...args) {
  return itemListRef.value?.scrollToUri?.(...args)
}

// Local hierarchies can provide a complete path without a registry.
function findLoadedPath(concepts, uri, seen = new Set()) {
  for (const concept of concepts) {
    if (!concept?.uri || seen.has(concept)) {
      continue
    }
    if (jskos.compare(concept, { uri })) {
      return [concept]
    }
    seen.add(concept)
    const path = findLoadedPath(concept.narrower || [], uri, seen)
    if (path) {
      return [concept, ...path]
    }
  }
  return null
}

// Navigate to a concept URI in the hierarchy.
async function navigateToUri(uriOrConcept, { select = true, onlyIfNotInView = true } = {}) {
  const uri = typeof uriOrConcept === "string" ? uriOrConcept : uriOrConcept?.uri
  if (!uri) {
    return false
  }

  await ensureTopConcepts()

  // Fast path: already rendered -> scroll (+ optional select)
  const rendered = items.value.find(i => jskos.compare(i.concept, { uri }))?.concept
  if (rendered) {
    if (select) {
      emit("update:modelValue", rendered)
    }
    await nextTick()
    scrollToUri(uri, onlyIfNotInView)
    return true
  }

  if (!props.hierarchy) {
    return false
  }

  let chain = findLoadedPath(loadedConcepts.value, uri)
  if (!chain) {
    if (!registry.value?.getConcepts) {
      return false
    }
    // Build parent chain target -> ... -> root using the registry.
    chain = [{ uri }]
    try {
      const fetchOne = async uri => await registry.value?.getConcepts({ concepts: [{ uri }] }).then(c => c?.[0])
      let current = await fetchOne(uri)
      const seen = new Set([uri])

      while (current) {
        const parentUri = (current.ancestors?.[0] || current.broader?.[0])?.uri
        if (!parentUri || seen.has(parentUri)) {
          break
        }
        seen.add(parentUri)
        chain.push({ uri: parentUri })
        current = await fetchOne(parentUri)
      }
      chain.reverse()
    } catch(e) {
      return false
    }
  }

  // Walk from root -> target, opening/loading narrower
  let current = loadedConcepts.value?.find(c => jskos.compare(c, chain[0]))
  if (!current) {
    return false
  }

  for (let i = 1; i < chain.length; i++) {
    // Mark open (reactive)
    isOpen[current.uri] = true

    // Load children if needed
    await getNarrower(current)

    const next = (current.narrower || []).find(ch => jskos.compare(ch, chain[i]))
    if (!next) {
      return false
    }
    current = next
  }

  // Select + scroll
  if (select) {
    emit("update:modelValue", current)
  }
  await nextTick()
  scrollToUri(uri, onlyIfNotInView)
  return true
}

defineExpose({ isUriInView, scrollToUri, navigateToUri, open, close, collapse })
</script>

<style>
.jskos-vue-conceptTree {
  user-select: none;
}
.jskos-vue-conceptTree > div {
  display: flex;
  padding-left: 0px !important;
}
.jskos-vue-conceptTree-depthSpacer {
  flex: 0 0 10px;
  border-right: 1px dashed lightgray;
}
.jskos-vue-conceptTree-arrow {
  flex: 0 0 20px;
  text-align: right;
}
.jskos-vue-conceptTree-arrow > div {
  padding-left: 0 !important;
}
</style>

<style scoped>
/* Add padding to list elements when hierachy is turned off */
.jskos-vue-conceptTree-noHierarchy > div {
  padding-left: 5px !important;
}
</style>
