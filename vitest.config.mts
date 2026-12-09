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
			include: [
				'src/dominio/**/*.ts',
				'src/aplicacao/**/*.ts',
				// Só o que dos adaptadores roda em Node, sem o editor: o que importa `vscode` em execução fica de fora.
				'src/adaptadores/atraso/**/*.ts',
				'src/adaptadores/vscode/diagnosticos/SEVERIDADE_POR_VALOR_DO_EDITOR.ts',
				'src/adaptadores/vscode/diagnosticos/converterSeveridade.ts',
				'src/adaptadores/vscode/diagnosticos/converterValorDeCodigo.ts',
				'src/adaptadores/vscode/diagnosticos/converterCodigoDoDiagnostico.ts',
				'src/adaptadores/vscode/diagnosticos/normalizarDocumento.ts',
				'src/adaptadores/vscode/diagnosticos/converterDiagnostico.ts',
				'src/adaptadores/vscode/diagnosticos/listarDiagnosticosConvertidos.ts',
				'src/adaptadores/vscode/configuracao/acrescentarRegraNaListaDeExclusao.ts',
				'src/adaptadores/vscode/configuracao/descreverCausaDaRecusa.ts',
				'src/adaptadores/vscode/configuracao/lerFontesGravadasPeloUsuario.ts',
				'src/adaptadores/vscode/eventos/listarDocumentosDoEvento.ts',
				'src/adaptadores/vscode/fronteira/protegerCallbackDoEditor.ts',
			],
			reporter: ['text', 'lcov'],
			reportsDirectory: 'coverage',
			// Gate de cobertura de dominio, aplicacao e das partes puras dos adaptadores: ver TESTES.md.
			thresholds: { lines: 100, branches: 100, functions: 100, statements: 100 },
		},
	},
});
