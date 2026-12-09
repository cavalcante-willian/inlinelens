import { join } from 'node:path';

/**
 * Monta os argumentos de linha de comando do editor de teste.
 *
 * O editor abre o espaço de trabalho de exemplo, com dados e extensões em pastas próprias, de modo que uma
 * configuração alterada pelo teste nunca vaza para o editor de quem desenvolve, e sem nenhuma extensão instalada.
 * `--no-sandbox` e `--disable-gpu` são para rodar num contêiner, sem placa de vídeo nem privilégios para o sandbox do
 * Electron.
 *
 * @param pastaDeDados - uma pasta temporária e exclusiva desta execução
 * @param espaco - a pasta do espaço de trabalho de exemplo
 * @returns os argumentos para o editor
 */
export function montarArgumentosDoEditor(pastaDeDados: string, espaco: string): readonly string[] {
	return [
		espaco,
		`--user-data-dir=${join(pastaDeDados, 'dados')}`,
		`--extensions-dir=${join(pastaDeDados, 'extensoes')}`,
		'--disable-extensions',
		'--disable-workspace-trust',
		'--no-sandbox',
		'--disable-gpu',
	];
}
