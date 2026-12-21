# LoadingIndicator

Spinning loading indicator. Inline text is available to assistive technology;
overlay text is visible.

## Props

- `size` *string, default `md`* — size of the indicator: `sm | md | lg | xl`
- `overlay` *boolean, default `false`* — cover the nearest positioned parent and center the indicator and text
- `text` *string, default `null`* — custom loading message; defaults to localized "Loading…" or "Lädt…"

## CSS classes and variables

- `.jskos-vue-loadingIndicator` — the component element 
- `.jskos-vue-loadingIndicator-overlay` — overlay container
- `--jskos-vue-loadingIndicator-primary-color` *string, default `lightgray`* — color of the ring
- `--jskos-vue-loadingIndicator-secondary-color` *string, default `blue`* — color of the spinner
- `--jskos-vue-loadingIndicator-overlay-bgColor` *string, default `var(--jskos-vue-bgColor)`* — overlay background, following the light or dark theme

## Examples

::: component-view
<script setup>
import LoadingIndicator from "../../src/components/LoadingIndicator.vue"
</script>

<ul>
  <li v-for="size in ['sm', 'md', 'lg', 'xl']" :key="size">
    {{ size }}: <loading-indicator :size="size" />
  </li>
  <li>
    Different color: <loading-indicator style="--jskos-vue-loadingIndicator-secondary-color: red;" />
  </li>
  <li>
    Custom accessible text: <loading-indicator text="Starting app…" />
  </li>
</ul>

<div style="position: relative; min-height: 7rem; border: 1px solid var(--jskos-vue-border-color);">
  <p>Content being loaded</p>
  <loading-indicator overlay />
</div>
:::
