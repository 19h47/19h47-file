# @19h47/file

A custom element that validates the files of a native `<input type="file">`: accepted types, maximum size, and an accessible error message.

The input stays a real form control: its label, keyboard support, form submission and drag and drop are the browser's. The element only adds what the platform lacks:

- checks each file against the input's `accept` attribute, which the browser only uses as a hint for the file picker;
- checks each file against a maximum size;
- reports errors through constraint validation (`setCustomValidity`), so the form refuses to submit and `:invalid` / `:user-invalid` apply;
- sets `aria-invalid` and writes the error into an element you describe the input with;
- optionally writes the names of the selected files.

[Demo](https://19h47.github.io/19h47-file/)

## Installation

```sh
pnpm add @19h47/file
```

## Usage

Importing the module defines `<input-file>`:

```js
import '@19h47/file';
```

```html
<input-file max-size="2000000">
	<label for="resume">Resume</label>
	<input
		type="file"
		id="resume"
		name="resume"
		accept=".pdf,.jpg,.jpeg,.png"
		aria-describedby="resume-hint resume-error"
		required />
	<p id="resume-hint">PDF, JPEG or PNG, 2 MB maximum.</p>
	<p id="resume-error" data-part="error" aria-live="polite"></p>
</input-file>
```

The element works on the first `input[type="file"]` it contains, and does nothing if there is none. It brings no styles and no layout: `<input-file>` is `display: inline` until you style it.

### Attributes

| Attribute      | Description                                                                                          |
| -------------- | ---------------------------------------------------------------------------------------------------- |
| `max-size`     | Maximum size of each file, in bytes. No limit when absent. Also available as the `maxSize` property. |
| `type-message` | Error when a file doesn't match `accept`. Placeholder: `{name}`.                                     |
| `size-message` | Error when a file exceeds `max-size`. Placeholders: `{name}`, `{size}`, `{max}`.                     |

Accepted types come from the input's own [`accept`](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/accept) attribute: extensions (`.pdf`), MIME types (`application/pdf`) and wildcards (`image/*`). Without `accept`, every type is valid.

Default messages are in French. Sizes are formatted with `Intl.NumberFormat` in the language of the closest `lang` attribute, in SI units (1 MB = 1,000,000 bytes):

```html
<input-file
	max-size="5000000"
	type-message="“{name}” is not an image."
	size-message="“{name}” weighs {size}, the maximum is {max}."></input-file>
```

### Parts

| Element               | Content                                                                              |
| --------------------- | ------------------------------------------------------------------------------------ |
| `[data-part="error"]` | The error message, emptied when the selection is valid.                              |
| `[data-part="name"]`  | The names of the selected files, or its initial content when the selection is empty. |

Both are optional. Use `[data-part="name"]` when you hide the input's own file name, for instance in a drop zone; an `<output>` announces the change to screen readers by itself.

### Behavior

- Validation runs on `change`, and after the form is reset.
- An error already in `[data-part="error"]` when the page loads, rendered by the server for instance, stays until the user picks files.
- Read the result from the input: `input.validity.valid`, `input.validationMessage`.

## Styling

Style the native button with [`::file-selector-button`](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Selectors/::file-selector-button):

```css
input[type='file']::file-selector-button {
	padding: 0.5rem 1rem;
	border: 0;
	border-radius: 0.5rem;
	font: inherit;
}

input[type='file']:user-invalid::file-selector-button {
	background: crimson;
}
```

For a drop zone, stretch the input over the zone with `opacity: 0`: clicks and dropped files reach the input natively. Never hide the input with `display: none` or `visibility: hidden`, which removes it from the accessibility tree and from keyboard navigation.

```html
<input-file max-size="5000000">
	<label for="photos">Photos</label>
	<div class="dropzone">
		<span aria-hidden="true">Drop your images or click to choose them</span>
		<output for="photos" data-part="name">No image chosen</output>
		<input type="file" id="photos" name="photos" accept="image/*" multiple />
	</div>
</input-file>
```

```css
.dropzone {
	position: relative;
}

.dropzone input {
	position: absolute;
	inset: 0;
	opacity: 0;
	cursor: pointer;
}

.dropzone:has(input:focus-visible) {
	outline: 2px solid;
	outline-offset: 2px;
}
```

## Migration

### From 2.x to 3.0

Version 3.0 replaces the `InputFile` class with the `<input-file>` custom element, around a visible native input.

1. **Import**: the package is ESM only and has no default global anymore. Replace the instantiation with an import:

    ```diff
    - import InputFile from '@19h47/file';
    -
    - document.querySelectorAll('.js-file').forEach(element => {
    - 	const file = new InputFile(element, { size: 2000000 });
    - 	file.init();
    - });
    + import '@19h47/file';
    ```

2. **Markup**: replace the `div` with `role="button"` and `tabindex="0"` by `<input-file>`. Keep the input visible, or hide it with `opacity: 0` (see [Styling](#styling)), never with `display: none`. Give it a `<label>`.

    ```diff
    - <div class="js-file" role="button" tabindex="0">
    - 	<div class="js-information">No file chosen</div>
    - 	<div class="d-none"><input type="file" name="file" /></div>
    - </div>
    + <input-file max-size="2000000">
    + 	<label for="file">File</label>
    + 	<input type="file" id="file" name="file" accept=".jpg,.jpeg,.png,.pdf" aria-describedby="file-error" />
    + 	<p id="file-error" data-part="error" aria-live="polite"></p>
    + </input-file>
    ```

3. **Options** become attributes:

    | 2.x                    | 3.0                                                                                 |
    | ---------------------- | ----------------------------------------------------------------------------------- |
    | `size`                 | `max-size`; no default limit anymore, 2.x had 2,000,000 bytes.                      |
    | `types`                | `accept` on the input, with extensions or MIME types.                               |
    | `messages.invalidType` | `type-message`                                                                      |
    | `messages.invalidSize` | `size-message`, with `{size}` and `{max}` placeholders instead of an appended size. |
    | `messages.invalidFile` | `required` on the input: the browser reports a missing file.                        |

4. **Information**: `.js-information` becomes `[data-part="name"]` for the file names, and `[data-part="error"]` for errors, which 2.x wrote in the same element.
5. **State**: `aria-invalid` moves from the wrapper to the input. `change()` and `init()` are gone: read `input.validity` instead.
