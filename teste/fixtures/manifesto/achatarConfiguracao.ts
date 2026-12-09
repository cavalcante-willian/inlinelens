import type { Registro } from '@/dominio/configuracao/Registro';
import { ehRegistro } from '@/dominio/configuracao/ehRegistro';

/**
 * Achata um objeto de grupos aninhados em chaves com ponto, como `mensagem.modelo`.
 *
 * Só desce em objetos comuns: uma lista ou um valor primitivo é uma folha, e fica como está. É a forma em que
 * `CONFIGURACAO_PADRAO` pode ser comparado com as chaves do manifesto. Aceita qualquer objeto, e não só um `Registro`,
 * porque o tipo da configuração é uma interface, sem assinatura de índice.
 *
 * @param grupo - o objeto de grupos aninhados
 * @param prefixo - o que antecede cada chave, vazio na raiz
 * @returns as folhas, cada uma na chave completa
 */
export function achatarConfiguracao(grupo: object, prefixo = ''): Registro {
	return Object.fromEntries(
		Object.entries(grupo).flatMap(([chave, valor]: [string, unknown]) =>
			ehRegistro(valor)
				? Object.entries(achatarConfiguracao(valor, `${prefixo}${chave}.`))
				: [[`${prefixo}${chave}`, valor]],
		),
	);
}
