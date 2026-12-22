# LicenseInfo

Component to display license information of a [JSKOS item](https://gbv.github.io/jskos/#item).

The tooltip's “License” text follows the UI locale. License and publisher labels
use the shared [content language selection](../utilities/useContentLanguage).

## Props

- `item` *object, required* —  JSKOS item (concept or concept scheme)

## Examples

::: sfc
<script setup>
import { LicenseInfo } from "jskos-vue"

const item = {
  license: [
    {
      uri: "http://creativecommons.org/publicdomain/zero/1.0/",
      notation: ["CC0"],
    },
    {
      uri: "http://example.com/license/",
      prefLabel: { en: "Example License" },
      notation: ["EX"],
    },
    {
      uri: "http://example.com/license-no-label/",
      notation: ["NOL"],
    },
    {
      uri: "http://example.com/license-only-label/",
      prefLabel: { en: "Test Label" },
    },
    {
      uri: "http://example.com/license-no-label-no-notation/",
    },
  ],
  publisher: [
    {
      url: "https://www.gbv.de",
      prefLabel: {
        en: "VZG",
      },
    }
  ],
}
</script>

<template>
<license-info :item="item" />
</template>
:::
