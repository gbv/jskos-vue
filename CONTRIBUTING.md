# Contributing to jskos-vue

> Thanks for your interest in improving jskos-vue and its documentation, your contributions are welcome!

To start contributing please make sure you have a [GitHub account](https://github.com/signup/free). Bug reports and feature requests can best be given [as GitHub issues](https://github.com/gbv/jskos-vue/issues). We use a [GitHub repository](https://github.com/gbv/jskos-vue) for version control and CI. 

## Development

Please work on the `dev` branch during development or better yet, work in a feature branch and merge into `dev` when ready.

```bash
git clone https://github.com/gbv/jskos-vue.git
cd jskos-vue
git checkout dev
npm install
```

We are using [VitePress](https://vitepress.vuejs.org) for documentation as well as component development as it includes live reloading of Vue components as well.

Development server on port 4311 (<http://localhost:4311/>):

```bash
npm run docs:dev
```

## Documentation and examples

Each component and utility has its own documentation file in `docs/components/` or `docs/utilities/`. Interactive examples use `::: sfc` blocks containing a standalone Vue `<script setup>` and `<template>`. Each block has its own state. Avoid blank lines inside the template: the current plugin can otherwise leave template content outside the example. Page-level scripts and styles can still be used by other Markdown content.

Use the public package imports in examples. The documentation configuration maps `jskos-vue` to the local source during development and builds:

```html
<script setup>
import { ItemDetails } from "jskos-vue"
import * as jskos from "jskos-tools"
import { reactive } from "vue"
// ...
</script>
```

Examples that use Vue I18n, external APIs, or page-level CSS should state those prerequisites alongside the example.

Documentation build:

```bash
npm run docs:build # documentation build
BASE=/dist/ npm run docs:build # documentation build with base path
```

The documentation build will be in `docs/.vitepress/dist/`.

The demo in `src/App.vue` is used for component development and manual testing. `examples/browser.html` is a separate example that uses jskos-vue without a bundler.

## Examples

To work on the demo with live reload at <http://localhost:4310/>:

```bash
npm run dev
```

To build the demo into `examples/app/`:

```bash
npm run build-app
```

To build and preview it at <http://localhost:4173/>:

```bash
npm run app
```

To serve the built demo at <http://localhost:8080/app/> and the other examples from `examples/`:

```bash
npm run build-app
npm run examples
```

## Build

Library browser build:

```bash
npm run build
```

The browser build files will be in `dist/`.

## Tests

Please always run tests and aim at high test coverage.

```bash
npm test
npm run coverage
```

## Release

When a new release is ready (i.e. the features are finished, merged into `dev`, and all tests succeed), run the included release script (replace "patch" with "minor" or "major" if necessary):

```bash
npm run release:patch
```

This will:
- Check that we are on `dev`
- Run tests and build to make sure everything works
- Make sure `dev` is up-to-date
- Run `npm version patch` (or "minor"/"major")
- Push changes to `dev`
- Switch to `main`
- Merge changes from `dev`
- Push `main` with tags
- Switch back to `dev`

After running this, GitHub Actions will **automatically publish the new version to npm**. It will also create a new GitHub Release draft. Please **edit and publish the release draft manually**.
