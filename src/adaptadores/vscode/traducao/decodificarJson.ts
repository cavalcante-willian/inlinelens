import { tentar } from '@/dominio/resultado/tentar';

/**
 * Lê o texto UTF-8 de um arquivo JSON.
 *
 * Um conteúdo que não é JSON não é erro de quem chama: o resultado é `undefined`, que o montador do catálogo recusa
 * como uma tabela inválida. Qualquer outra falha, que não é de formato, segue como defeito.
 *
 * @param bytes - o conteúdo do arquivo, como o editor o lê
 * @returns o valor que o `JSON.parse` devolve, ou `undefined` quando o texto não é JSON
 */
export function decodificarJson(bytes: Uint8Array): unknown {
	const leitura = tentar(
		(): unknown => {
			const valor: unknown = JSON.parse(new TextDecoder().decode(bytes));
			return valor;
		},
		SyntaxError,
		() => undefined,
	);

	return leitura.tipo === 'sucesso' ? leitura.valor : undefined;
}
