## 0.8.0

- Improve hierarchical selection in ItemSelect, including controlled selection, deselection, and highlighting. (#56)
- Allow ItemName display options in ItemSelect and ItemSelected. (#56)
- Extend LoadingIndicator with an overlay and localized loading text. (#53)
- Fix and document the development demo application. (#28)
- Migrate interactive documentation examples to vitepress-plugin-sfc. (#50)
- Update dependencies.

## 0.7.1

- Fix highlighting of search queries containing regular expression characters in ItemSuggest. (#55)

## 0.7.0

- Add QualifiedStatements component with support for qualified relations, literals, dates, and nested statement inspection. (#23)
- Improve content language selection across components, with Vue I18n locale fallback. (#30)
- Add optional type filtering to ItemSuggest and ItemSelect. (#17)
- Extend MappingTable with configurable columns, confidence values, and optional table header. (#48)
- Extend automated tests.
- Update documentation and interactive examples.
- Update dependencies.

## 0.6.0

- Add MappingTable component

## 0.5.2

- Replace use of _getTop, _getNarrower, _getAncestors (#45)
- Collapse tree in `ItemSelect` by default until search input is entered. (#43)
- Support local `options` search in `ItemSuggest`. (#35)
- Add unit tests for utilities, plugins, and local `options` search. (#10)
- Update dependencies

## 0.5.1

- Fix automatic tree navigation in `ItemSelect` / `ConceptTree`
- Fix narrower loading in `ConceptTree` via `_getNarrower()` / registry
- Fix `ItemSuggest` request handling by removing problematic cancellation logic
- Update related tests and docs
- Update dependencies

## 0.5.0

- Expose open method in ConceptTree
- update dependencies
- Support dark mode (#37)
- Make most CSS classes global and document them
- Extend ConceptTree with registry, scheme, close, collapse
- Extend ItemSelect with registry, scheme and slot (#38, #39).
  Remove prop treeLoadNarrower (*breaking change*)
- Remove cdkRegistryToSuggestFunction (*breaking change* #31) 
- Update and extend documentation

## 0.4.0

- Add ItemSelect / ItemSelected / RemoveIcon components. (#4)
- Add component tests. (#25)
- Update Vue components to Composition API. (#22)
- Support and document usage of jskos-vue with Vue I18n. (#24)
- Docs and examples updated.
- Update dependencies.

## 0.3.19

- Update dependencies and release workflow

## 0.3.18

- ItemDetails: Allow using fields to hide license
- Update dependencies

## 0.3.17

- Improve LicenseInfo.
- Replace shields.io fallback badges with CSS badges.
- Small refactor.
- Update dependencies.

## 0.3.16

- ItemDetails: Fix styling issue when slots are used.

## 0.3.15

- Update dependencies.
- Update linting setup.
- Update GitHub workflows.
- Add npm package provenance. (#18)
- Fix styles and docs styles. (#21)

## 0.3.14

- Fix Modal component.

## 0.3.13

- LicenseInfo: Add (opt-in) support for fallback badges from shields.io.

## 0.3.11

- ItemDetails: Add fields prop to configure which details are shown.

## 0.3.10

- dateToString: Use jskos-tools' languagePreference by default to localize dates.
- ItemDetails: Add publisher.

## 0.3.9

- ConceptTree: Prevent closing subtree when one of those concepts is currently selected. (#20)

## 0.3.8

- LicenseInfo: Use prefLabel as first fallback if no badge exists.

## 0.3.7

- ItemDetails: Add flat property for a flat display of item details (instead of tabs). (experimental)

## 0.3.6

- ItemSuggest: Add placeholder prop

## 0.3.5

- ItemSuggest: Add localized placeholder.

## 0.3.4

- Fix small issue with update to ItemList

## 0.3.3

- Add beforeList/afterList slots for ItemList and ConceptTree

## 0.3.2

- ItemList: Fix issue where a loading item could be selected
- ItemDetails: Add additional slots

## 0.3.1

- ConceptTree/ItemList: Fix row highlighting when background color is given

## 0.3.0

- ItemList: Add isUriInView method and extend scrollToUri
- Small style adjustments
- Update all dependencies (and adjust configurations etc. according to breaking changes in those dependencies)

## 0.2.9

No release notes, please see source code changes

## 0.1.0

First npm release for jskos-vue. Note that breaking changes can occur at any time before we release v1. Refer to [the documentation](https://gbv.github.io/jskos-vue/) for further information.
