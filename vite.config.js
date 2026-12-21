import { defineConfig } from "vite"
import vue from "@vitejs/plugin-vue"
import { resolve } from "path"

/**
 * Allow two different builds:
 * - `npm run build` builds the library into dist/
 * - `npm run build-app` builds App.vue into examples/app/
 *
 * Each build empties only its own destination folder.
 */
const appBuild = process.env.BUILD_MODE === "app"
let build = {
  outDir: "dist",
  lib: {
    entry: resolve(__dirname, "src/index.js"),
    name: "JskosVue",
    cssFileName: "style",
  },
  rollupOptions: {
    external: ["vue", "jskos-tools", "jskos-vue-tabs", "vue-scrollto", "vue-flexible-table", "cocoda-sdk"],
    output: {
      exports: "named",
      globals: {
        vue: "Vue",
        "jskos-tools": "jskos",
        "jskos-vue-tabs": "JskosVueTabs",
        "vue-flexible-table": "VueFlexibleTable",
        "vue-scrollto": "VueScrollTo",
      },
    },
  },
}

if (appBuild) {
  build = {
    outDir: "examples/app",
  }
}

export default defineConfig({
  base: appBuild ? "./" : undefined,
  plugins: [vue()],
  build,
})
