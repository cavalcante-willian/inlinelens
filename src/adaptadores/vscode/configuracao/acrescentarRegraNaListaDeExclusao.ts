import { lerListaDeTextos } from '@/dominio/configuracao/lerListaDeTextos';
import { lerOpcaoOuPadrao } from '@/dominio/configuracao/lerOpcaoOuPadrao';
import type { ConfiguracaoRecusadaPeloEditor } from '@/dominio/erro/ConfiguracaoRecusadaPeloEditor';
import type { Resultado } from '@/dominio/resultado/Resultado';

/** A recusa de um valor atual que não é uma lista de textos: o texto vai ao log, e o valor do usuário fica intacto. */
const RECUSA_DE_VALOR_ATUAL: ConfiguracaoRecusadaPeloEditor = {
	tipo: 'configuracaoRecusadaPeloEditor',
	motivo: 'O valor atual de exclusao.fontes não é uma lista de textos, e não foi sobrescrito.',
};

/**
 * Acrescenta uma regra ao fim da lista atual de exclusões por fonte do usuário.
 *
 * A lista atual vem como `unknown`, do jeito que o usuário a deixou. Ausente, é uma lista vazia. Uma lista de textos
 * recebe a regra no fim, e as que já estavam ficam como estavam. Qualquer outro valor, como um texto digitado onde se
 * espera uma lista, **recusa** a operação: gravar por cima apagaria, em silêncio, o que o usuário escreveu.
 *
 * @param atuais - o valor atual da opção no escopo do usuário, como o editor o entregou
 * @param regra - o texto da regra a acrescentar
 * @returns a lista nova a gravar, ou {@link ConfiguracaoRecusadaPeloEditor} quando o valor atual não é uma lista
 */
export function acrescentarRegraNaListaDeExclusao(
	atuais: unknown,
	regra: string,
): Resultado<readonly string[], ConfiguracaoRecusadaPeloEditor> {
	const leitura = lerOpcaoOuPadrao(atuais, bruto => lerListaDeTextos(bruto, 'exclusao.fontes'), []);

	return leitura.erros.length === 0
		? { tipo: 'sucesso', valor: [...leitura.valor, regra] }
		: { tipo: 'falha', erro: RECUSA_DE_VALOR_ATUAL };
}
