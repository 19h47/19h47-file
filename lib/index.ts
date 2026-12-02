const defaultMessages = {
	type: 'Le format du fichier « {name} » n’est pas accepté.',
	size: 'Le fichier « {name} » pèse {size}, le maximum est de {max}.',
};

const sizeUnits = [
	{ unit: 'byte', bytes: 1 },
	{ unit: 'kilobyte', bytes: 1e3 },
	{ unit: 'megabyte', bytes: 1e6 },
	{ unit: 'gigabyte', bytes: 1e9 },
] as const;

const formatSize = (size: number, locale?: string): string => {
	const { unit, bytes } = sizeUnits.findLast(({ bytes }) => size >= bytes) ?? sizeUnits[0];
	const format = new Intl.NumberFormat(locale, {
		style: 'unit',
		unit,
		maximumFractionDigits: 1,
	});

	return format.format(size / bytes);
};

/**
 * @see https://html.spec.whatwg.org/multipage/input.html#attr-input-accept
 */
const matchesSpecifier = (file: File, specifier: string): boolean => {
	if (specifier.startsWith('.')) {
		return file.name.toLowerCase().endsWith(specifier);
	}

	if (specifier.endsWith('/*')) {
		return file.type.startsWith(specifier.slice(0, -1));
	}

	return file.type === specifier;
};

const fillTemplate = (template: string, values: Record<string, string>): string =>
	template.replace(/\{(\w+)\}/g, (placeholder, key: string) => values[key] ?? placeholder);

/**
 * Validates and describes the native file input it wraps.
 *
 * @see https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input/file
 */
export default class InputFile extends HTMLElement {
	#controller: AbortController | null = null;
	#placeholder: string | null = null;

	get input(): HTMLInputElement | null {
		return this.querySelector('input[type="file"]');
	}

	/**
	 * Maximum size of each file, in bytes.
	 */
	get maxSize(): number {
		const maxSize = Number.parseInt(this.getAttribute('max-size') ?? '', 10);

		return Number.isNaN(maxSize) ? Infinity : maxSize;
	}

	set maxSize(value: number) {
		this.setAttribute('max-size', value.toString());
	}

	connectedCallback() {
		const { input } = this;

		if (!input) {
			return;
		}

		this.#controller = new AbortController();
		this.#placeholder ??= this.#part('name')?.textContent ?? '';

		const { signal } = this.#controller;
		const updateAfterReset = () => setTimeout(() => this.#update());

		input.addEventListener('change', () => this.#update(), { signal });
		input.form?.addEventListener('reset', updateAfterReset, { signal });

		// The browser may restore a selection on back navigation; an empty
		// selection keeps any error rendered by the server.
		if (input.files?.length) {
			this.#update();
		}
	}

	disconnectedCallback() {
		this.#controller?.abort();
	}

	#part(name: string): HTMLElement | null {
		return this.querySelector(`[data-part="${name}"]`);
	}

	#locale(): string | undefined {
		return this.closest('[lang]')?.getAttribute('lang') || undefined;
	}

	#validate(input: HTMLInputElement, files: File[]): string {
		const specifiers = input.accept
			.split(',')
			.map(specifier => specifier.trim().toLowerCase())
			.filter(Boolean);
		const { maxSize } = this;
		const locale = this.#locale();

		for (const file of files) {
			const accepted =
				0 === specifiers.length ||
				specifiers.some(specifier => matchesSpecifier(file, specifier));

			if (!accepted) {
				const template = this.getAttribute('type-message') ?? defaultMessages.type;

				return fillTemplate(template, { name: file.name });
			}

			if (file.size > maxSize) {
				const template = this.getAttribute('size-message') ?? defaultMessages.size;

				return fillTemplate(template, {
					name: file.name,
					size: formatSize(file.size, locale),
					max: formatSize(maxSize, locale),
				});
			}
		}

		return '';
	}

	#update() {
		const { input } = this;

		if (!input) {
			return;
		}

		const files = [...(input.files ?? [])];
		const error = this.#validate(input, files);

		input.setCustomValidity(error);

		if (error) {
			input.setAttribute('aria-invalid', 'true');
		} else {
			input.removeAttribute('aria-invalid');
		}

		const errorPart = this.#part('error');

		if (errorPart) {
			errorPart.textContent = error;
		}

		const namePart = this.#part('name');

		if (namePart) {
			const names = files.map(file => file.name);
			const list = new Intl.ListFormat(this.#locale(), { type: 'conjunction' });

			namePart.textContent = names.length ? list.format(names) : this.#placeholder;
		}
	}
}

declare global {
	interface HTMLElementTagNameMap {
		'input-file': InputFile;
	}
}

if (!customElements.get('input-file')) {
	customElements.define('input-file', InputFile);
}
