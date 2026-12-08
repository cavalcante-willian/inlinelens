// Configuração do ESLint (formato "flat"). Cada bloco cita o documento de padronização que o motiva.
import js from '@eslint/js';
import { createTypeScriptImportResolver } from 'eslint-import-resolver-typescript';
import importX from 'eslint-plugin-import-x';
import jsdoc from 'eslint-plugin-jsdoc';
import tsdoc from 'eslint-plugin-tsdoc';
import globals from 'globals';
import tseslint from 'typescript-eslint';

// ── Imposição das camadas e da segurança ────────────────────────────────────
// fundamentos/ESTRUTURA.md (regra de dependência) e qualidade/SEGURANCA.md (o que a extensão nunca faz).

const MENSAGEM_NODE =
	'Nenhuma API exclusiva do Node: use a API do editor (workspace.fs etc.). Ver qualidade/SEGURANCA.md.';
const MODULOS_DO_NODE = [
	'fs',
	'fs/promises',
	'path',
	'os',
	'child_process',
	'http',
	'https',
	'http2',
	'net',
	'tls',
	'dgram',
	'dns',
	'worker_threads',
	'cluster',
	'stream',
	'zlib',
	'crypto',
	'process',
];

const MENSAGEM_PARA_CIMA =
	'Importação que sobe de pasta é proibida: use o alias `@/` (src/) ou `@teste/` (teste/). Só `./` é relativo.';

/** Proibição de `../`, comum a todo arquivo: o `no-restricted-imports` de um bloco substitui o de outro. */
const IMPORTACAO_PARA_CIMA = {
	paths: [{ name: '..', message: MENSAGEM_PARA_CIMA }],
	patterns: [{ group: ['../**'], message: MENSAGEM_PARA_CIMA }],
};

/**
 * Monta a regra `no-restricted-imports` de uma camada.
 *
 * @param {{ vscode: boolean; camadasProibidas: string[] }} camada
 */
function restricoesDeImportacao({ vscode, camadasProibidas }) {
	return [
		'error',
		{
			paths: [
				...IMPORTACAO_PARA_CIMA.paths,
				...(vscode
					? [
							{
								name: 'vscode',
								message:
									'Só adaptadores, composição e o ponto de entrada importam vscode (ver fundamentos/ESTRUTURA.md).',
							},
						]
					: []),
				...MODULOS_DO_NODE.map(name => ({ name, message: MENSAGEM_NODE })),
			],
			patterns: [
				...IMPORTACAO_PARA_CIMA.patterns,
				{ group: ['node:*'], message: MENSAGEM_NODE },
				{
					group: ['@teste/**', '**/teste/**'],
					message: 'Código de produção nunca importa de teste/ (ver fundamentos/ESTRUTURA.md).',
				},
				...camadasProibidas.map(camada => ({
					group: [`@/${camada}`, `@/${camada}/**`, `**/${camada}/**`],
					message: `Esta camada não pode depender de ${camada} (ver a regra de dependência em fundamentos/ESTRUTURA.md).`,
				})),
			],
		},
	];
}

const CAMADAS = {
	dominio: { vscode: true, camadasProibidas: ['aplicacao', 'adaptadores', 'composicao'] },
	aplicacao: { vscode: true, camadasProibidas: ['adaptadores', 'composicao'] },
	adaptadores: { vscode: false, camadasProibidas: ['composicao'] },
	composicao: { vscode: false, camadasProibidas: [] },
};

// ── Regras de código ────────────────────────────────────────────────────────
// codigo/CONDICIONAIS.md, codigo/TYPESCRIPT.md, codigo/NOMENCLATURA.md.

const regrasDeCodigo = {
	// Condicionais e fluxo (codigo/CONDICIONAIS.md)
	'@typescript-eslint/switch-exhaustiveness-check': [
		'error',
		{ requireDefaultForNonUnion: false, considerDefaultExhaustiveForUnions: false },
	],
	'@typescript-eslint/strict-boolean-expressions': [
		'error',
		{
			allowString: false,
			allowNumber: false,
			allowNullableObject: false,
			allowNullableBoolean: false,
			allowNullableString: false,
			allowNullableNumber: false,
			allowAny: false,
		},
	],
	'@typescript-eslint/prefer-nullish-coalescing': 'error',
	'@typescript-eslint/no-non-null-assertion': 'error',
	eqeqeq: ['error', 'always'],
	curly: ['error', 'multi-line'],
	'no-nested-ternary': 'error',
	complexity: ['error', 10],
	'max-depth': ['error', 3],
	'max-params': ['error', 4],
	'max-classes-per-file': ['error', 1],
	'no-restricted-syntax': [
		'error',
		{
			selector: 'ForInStatement',
			message: 'for...in itera chaves herdadas: use Object.entries, Map ou for...of (codigo/CONDICIONAIS.md).',
		},
		{
			selector: 'TSEnumDeclaration',
			message: 'Sem enum: use união de literais ou união discriminada (codigo/TYPESCRIPT.md, seção 7).',
		},
		{
			selector: "SwitchCase[test=null]:not(:has(CallExpression[callee.name='garantirExaustivo']))",
			message:
				'default só é permitido chamando garantirExaustivo(valor); nunca um valor neutro ' +
				'(codigo/CONDICIONAIS.md, nível 2).',
		},
	],

	// Tipos e erros (codigo/TYPESCRIPT.md)
	'@typescript-eslint/no-explicit-any': 'error',
	// Nada cala o compilador sem explicar por quê (codigo/TYPESCRIPT.md, seção 16).
	'@typescript-eslint/ban-ts-comment': [
		'error',
		{
			'ts-ignore': true,
			'ts-nocheck': true,
			'ts-expect-error': 'allow-with-description',
			minimumDescriptionLength: 10,
		},
	],
	'@typescript-eslint/consistent-type-assertions': ['error', { assertionStyle: 'never' }],
	'@typescript-eslint/consistent-type-imports': [
		'error',
		{ prefer: 'type-imports', fixStyle: 'separate-type-imports' },
	],
	'@typescript-eslint/explicit-module-boundary-types': 'error',
	'@typescript-eslint/no-floating-promises': 'error',
	'@typescript-eslint/no-misused-promises': 'error',
	'@typescript-eslint/only-throw-error': 'error',
	'@typescript-eslint/prefer-readonly': 'error',
	'@typescript-eslint/no-unnecessary-condition': 'error',
	'@typescript-eslint/no-deprecated': 'error',
	'@typescript-eslint/no-confusing-void-expression': ['error', { ignoreArrowShorthand: true }],
	'@typescript-eslint/restrict-template-expressions': ['error', { allowNumber: true }],
	'no-param-reassign': ['error', { props: true }],
	'no-console': 'error',
	'no-eval': 'error',
	'no-implied-eval': 'error',
	'no-new-func': 'error',

	// Ordem dentro de classes (codigo/TYPESCRIPT.md, seção 13): campos, construtor, getters, públicos, privados, static.
	'@typescript-eslint/member-ordering': [
		'error',
		{
			default: [
				'signature',
				'public-instance-field',
				'protected-instance-field',
				'private-instance-field',
				'constructor',
				'get',
				'set',
				'public-instance-method',
				'protected-instance-method',
				'private-instance-method',
				'public-static-field',
				'public-static-method',
				'private-static-field',
				'private-static-method',
			],
		},
	],

	// Nomes (codigo/NOMENCLATURA.md): o idioma dos identificadores é conferido em revisão, não pelo lint.
	'@typescript-eslint/naming-convention': [
		'error',
		{ selector: 'default', format: ['camelCase'] },
		{ selector: 'variable', format: ['camelCase', 'UPPER_CASE'] },
		{ selector: 'parameter', format: ['camelCase'], leadingUnderscore: 'allow' },
		{ selector: 'typeLike', format: ['PascalCase'] },
		{ selector: 'import', format: ['camelCase', 'PascalCase'] },
		{ selector: 'objectLiteralProperty', format: null },
		{ selector: 'typeProperty', format: null },
		{ selector: 'enumMember', format: null },
	],

	// Imports (codigo/TYPESCRIPT.md, seção 14)
	'import-x/no-cycle': 'error',
	'import-x/no-self-import': 'error',
	'import-x/no-duplicates': 'error',
	'import-x/no-default-export': 'error',
	'import-x/no-mutable-exports': 'error',
	'import-x/no-useless-path-segments': 'error',
};

// ── Documentação (codigo/DOCUMENTACAO.md) ───────────────────────────────────

const regrasDeDocumentacao = {
	'tsdoc/syntax': 'error',
	'jsdoc/require-jsdoc': [
		'error',
		{
			publicOnly: true,
			require: { FunctionDeclaration: true, ClassDeclaration: true, MethodDefinition: true },
			contexts: ['TSInterfaceDeclaration', 'TSTypeAliasDeclaration'],
		},
	],
	'jsdoc/no-types': 'error',
	'jsdoc/check-param-names': 'error',
	'jsdoc/require-param': ['error', { checkDestructured: false }],
	'jsdoc/require-param-description': 'error',
	'jsdoc/require-hyphen-before-param-description': ['error', 'always'],
	'jsdoc/require-returns': 'error',
	'jsdoc/require-returns-description': 'error',
	'jsdoc/informative-docs': 'error',
	'jsdoc/check-alignment': 'error',
	'jsdoc/multiline-blocks': 'error',
	'jsdoc/no-multi-asterisks': 'error',
	'jsdoc/empty-tags': 'error',
};

export default tseslint.config(
	// Saídas geradas, dependências e referência local ficam fora de qualquer verificação.
	{
		ignores: [
			'node_modules/**',
			'dist/**',
			'saida_teste/**',
			'coverage/**',
			'documentacao_gerada/**',
			'artefatos/**',
			'.vscode-test/**',
			'.old/**',
			'teste/integracao/espaco_de_trabalho/**',
			'teste/integracao/extensao_minima/**',
		],
	},

	// Supressão: pontual e justificada. Uma diretiva que não suprime nada falha o lint.
	{ linterOptions: { reportUnusedDisableDirectives: 'error' } },

	// Base para todo código TypeScript, com verificação de tipos.
	{
		files: ['**/*.ts'],
		extends: [
			js.configs.recommended,
			...tseslint.configs.strictTypeChecked,
			...tseslint.configs.stylisticTypeChecked,
		],
		languageOptions: {
			parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
		},
		plugins: { 'import-x': importX, jsdoc, tsdoc },
		settings: {
			// Analisador e extensões do preset de TypeScript: sem eles o import-x não lê os outros
			// arquivos .ts e regras como import-x/no-cycle não enxergam nada.
			...importX.flatConfigs.typescript.settings,
			'import-x/resolver-next': [
				createTypeScriptImportResolver({
					project: ['./tsconfig.json', './teste/integracao/tsconfig.json'],
					noWarnOnMultipleProjects: true,
				}),
			],
			'import-x/internal-regex': '^@(teste)?/',
			'import-x/core-modules': ['vscode'],
		},
		rules: {
			...regrasDeCodigo,
			...regrasDeDocumentacao,
			'no-restricted-imports': ['error', IMPORTACAO_PARA_CIMA],
		},
	},

	// Código de produção (src/): sem acesso ao processo, sem rede e sem dependências de desenvolvimento
	// (qualidade/SEGURANCA.md).
	{
		files: ['src/**/*.ts'],
		rules: {
			'no-restricted-globals': [
				'error',
				{ name: 'fetch', message: 'A extensão não faz requisição de rede (qualidade/SEGURANCA.md).' },
				{ name: 'XMLHttpRequest', message: 'A extensão não faz requisição de rede (qualidade/SEGURANCA.md).' },
				{ name: 'WebSocket', message: 'A extensão não faz requisição de rede (qualidade/SEGURANCA.md).' },
				{ name: 'process', message: 'Sem acesso ao ambiente do processo (qualidade/SEGURANCA.md).' },
			],
			'import-x/no-extraneous-dependencies': ['error', { devDependencies: false, includeTypes: true }],
		},
	},

	// Camadas de src/: o que cada uma pode importar (fundamentos/ESTRUTURA.md).
	...Object.entries(CAMADAS).map(([camada, config]) => ({
		files: [`src/${camada}/**/*.ts`],
		rules: { 'no-restricted-imports': restricoesDeImportacao(config) },
	})),
	{
		files: ['src/extensao.ts'],
		rules: { 'no-restricted-imports': restricoesDeImportacao({ vscode: false, camadasProibidas: [] }) },
	},

	// Testes (qualidade/TESTES.md): TSDoc em cada `describe`, `it` e `it.each`, e em cada declaração de topo do arquivo,
	// sem `@param`/`@returns`; `as` só para fabricar entrada inválida de propósito.
	{
		files: ['teste/**/*.ts'],
		rules: {
			'jsdoc/require-jsdoc': [
				'error',
				{
					publicOnly: false,
					require: { FunctionDeclaration: true },
					contexts: [
						'ExpressionStatement[expression.callee.name="describe"]',
						'ExpressionStatement[expression.callee.name="it"]',
						'ExpressionStatement[expression.callee.callee.object.name="it"]',
						'Program > VariableDeclaration',
						'Program > TSTypeAliasDeclaration',
					],
				},
			],
			'jsdoc/require-param': 'off',
			'jsdoc/require-returns': 'off',
			'@typescript-eslint/consistent-type-assertions': [
				'error',
				{ assertionStyle: 'as', objectLiteralTypeAssertions: 'never' },
			],
			'@typescript-eslint/explicit-module-boundary-types': 'off',
			'max-classes-per-file': 'off',
			'import-x/no-extraneous-dependencies': ['error', { devDependencies: true, includeTypes: true }],
		},
	},
	// Testes unitários rodam em Node puro: nunca importam o módulo do editor (qualidade/TESTES.md).
	{
		files: ['teste/unitario/**/*.ts'],
		rules: {
			'no-restricted-imports': [
				'error',
				{
					paths: [
						...IMPORTACAO_PARA_CIMA.paths,
						{ name: 'vscode', message: 'Teste unitário roda em Node puro, sem o editor.' },
					],
					patterns: IMPORTACAO_PARA_CIMA.patterns,
				},
			],
		},
	},
	// Os testes de integração rodam dentro do editor: podem importar vscode e usar globais do executor.
	{
		files: ['teste/integracao/**/*.ts'],
		languageOptions: { globals: { ...globals.node, ...globals.mocha } },
	},

	// Arquivos de configuração: exportação padrão exigida pela ferramenta; sem regra de camada.
	{
		files: ['*.config.mts', '*.config.mjs'],
		rules: {
			'import-x/no-default-export': 'off',
			'import-x/no-extraneous-dependencies': 'off',
			'jsdoc/require-jsdoc': 'off',
			'no-restricted-globals': 'off',
			'@typescript-eslint/naming-convention': 'off',
		},
	},

	// JavaScript (configuração do empacotador e do ESLint): sem verificação de tipos.
	{
		files: ['**/*.{js,mjs,cjs}'],
		extends: [js.configs.recommended, tseslint.configs.disableTypeChecked],
		languageOptions: { globals: globals.node },
		rules: { 'no-console': 'error', eqeqeq: ['error', 'always'] },
	},
	{
		files: ['**/*.js'],
		languageOptions: { sourceType: 'commonjs' },
	},
);
