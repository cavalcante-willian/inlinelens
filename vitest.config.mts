import { fileURLToPath } from 'node:url';

import { defineConfig } from 'vitest/config';

export default defineConfig({
	resolve: {
		alias: {
			'@teste': fileURLToPath(new URL('./teste', import.meta.url)),
			'@': fileURLToPath(new URL('./src', import.meta.url)),
		},
	},
	test: {
		environment: 'node',
		include: ['teste/unitario/**/*.teste.ts'],
		passWithNoTests: true,
		clearMocks: true,
		restoreMocks: true,
		coverage: {
			provider: 'v8',
			include: ['src/dominio/**/*.ts', 'src/aplicacao/**/*.ts'],
			reporter: ['text', 'lcov'],
			reportsDirectory: 'coverage',
			// Gate de cobertura de dominio e aplicacao: ver docs/padronizacao/qualidade/TESTES.md.
			thresholds: { lines: 100, branches: 100, functions: 100, statements: 100 },
		},
	},
});
