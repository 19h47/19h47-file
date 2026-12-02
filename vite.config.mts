import { defineConfig } from 'vite';

export default defineConfig(({ mode }) => {
	if ('lib' === mode) {
		return {
			build: {
				target: 'es2018',
				lib: {
					entry: 'lib/index.ts',
					name: 'File',
					formats: ['umd'],
					fileName: () => 'main.js',
				},
				rolldownOptions: {
					output: { exports: 'named' },
				},
			},
		};
	}

	return {
		base: './',
		server: { port: 3000 },
		build: {
			target: 'es2018',
			outDir: 'docs',
		},
	};
});
