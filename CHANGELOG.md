# Changelog

## 3.0.0

### Breaking changes

See [Migration from 2.x to 3.0](README.md#from-2x-to-30).

- `InputFile` is now the `<input-file>` custom element, defined on import. `new InputFile(element, options)`, `init()` and `change()` are removed.
- The package is ESM only, with TypeScript declarations. The UMD bundle and its `File` global are removed.
- Options become attributes: `max-size`, `type-message`, `size-message`. Accepted types come from the input's `accept` attribute.
- There is no default maximum size anymore.
- `.js-information` is replaced by `[data-part="name"]` and `[data-part="error"]`.
- `aria-invalid` is set on the input instead of the wrapper.

### Features

- Errors go through constraint validation: an invalid selection blocks form submission.
- `accept` supports extensions and wildcards (`image/*`), and validates every file of a `multiple` input.
- Sizes and file lists are formatted in the page language with `Intl.NumberFormat` and `Intl.ListFormat`.
- The state is updated after a form reset.

### Fixes

- File names are written as text: a name containing HTML is no longer injected into the page.
- The input stays in the accessibility tree and keeps its label and native keyboard support.
