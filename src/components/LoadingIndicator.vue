<template>
  <div
    v-if="overlay"
    class="jskos-vue-loadingIndicator-overlay"
    role="status">
    <div
      :style="spinnerStyle"
      class="jskos-vue-loadingIndicator"
      aria-hidden="true" />
    <span>{{ text ?? t("loading") }}</span>
  </div>
  <div
    v-else
    :style="spinnerStyle"
    class="jskos-vue-loadingIndicator"
    role="status"
    :aria-label="text ?? t('loading')" />
</template>

<script setup>
import { computed } from "vue"
import { useLocale } from "../utils.js"
import "../shared.css"

/**
 * Component that displays a spinning loading indicator.
 */
const props = defineProps({
  /**
   * The size of the loading indicator.
   * `sm, md, lg, xl`
   */
  size: {
    type: String,
    default: "md",
  },
  overlay: { type: Boolean, default: false },
  text: { type: String, default: null },
})

const { t } = useLocale({
  en: { loading: "Loading…" },
  de: { loading: "Lädt…" },
})

const sizePixels = computed(() => ({
  sm: 9,
  md: 15,
  lg: 21,
  xl: 27,
}[props.size]))
const spinnerStyle = computed(() => ({
  border: `${sizePixels.value/3}px solid var(--jskos-vue-loadingIndicator-primary-color)`,
  "border-top": `${sizePixels.value/3}px solid var(--jskos-vue-loadingIndicator-secondary-color)`,
  width: `${sizePixels.value}px`,
  height: `${sizePixels.value}px`,
}))
</script>

<!-- adjusted from: https://www.w3schools.com/howto/howto_css_loader.asp -->
<style>
.jskos-vue-loadingIndicator {
  border-radius: 50%;
  animation: jskos-vue-loadingIndicator-spin 2s linear infinite;
  display: inline-block;
  vertical-align: middle;
}
.jskos-vue-loadingIndicator-overlay {
  position: absolute;
  inset: 0;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  text-align: center;
  background: var(--jskos-vue-loadingIndicator-overlay-bgColor);
}
@keyframes jskos-vue-loadingIndicator-spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}
</style>
