// @ts-check
'use strict';

const path = require('node:path');

/**
 * Configuração de empacotamento de um destino. O código é o mesmo para os dois: nenhuma API
 * exclusiva do Node é usada (ver docs/padronizacao/qualidade/SEGURANCA.md), então a única
 * diferença entre o destino de computador e o da web é o alvo do empacotador.
 *
 * @param {'node' | 'web'} destino
 * @param {boolean} producao
 * @returns {import('webpack').Configuration}
 */
function configurar(destino, producao) {
	return {
		name: destino,
		target: destino === 'node' ? 'node' : 'webworker',
		mode: producao ? 'production' : 'development',
		entry: './src/extensao.ts',
		output: {
			path: path.resolve(__dirname, 'dist', destino),
			filename: 'extensao.js',
			libraryTarget: 'commonjs2',
			devtoolModuleFilenameTemplate: '../../[resource-path]',
		},
		// O módulo do editor é fornecido em execução e nunca é empacotado.
		externals: { vscode: 'commonjs vscode' },
		resolve: {
			extensions: ['.ts', '.js'],
			alias: { '@': path.resolve(__dirname, 'src') },
		},
		module: {
			rules: [
				{
					test: /\.ts$/u,
					exclude: /node_modules/u,
					use: {
						loader: 'ts-loader',
						options: { configFile: 'tsconfig.build.json', compilerOptions: { noEmit: false } },
					},
				},
			],
		},
		// Sem mapa de código-fonte no pacote de produção.
		devtool: producao ? false : 'source-map',
		performance: { hints: false },
	};
}

/** @type {(ambiente: unknown, argumentos: { mode?: string }) => import('webpack').Configuration[]} */
module.exports = (_ambiente, argumentos) => {
	const producao = argumentos.mode === 'production';
	return [configurar('node', producao), configurar('web', producao)];
};
