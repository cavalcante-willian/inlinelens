import type { ConfiguracaoMalFormada } from '@/dominio/erro/ConfiguracaoMalFormada';

import type { LeituraDaConfiguracao } from './LeituraDaConfiguracao';
import type { Registro } from './Registro';
import type { ValorComErros } from './ValorComErros';
import { lerConfiguracaoDeAtraso } from './atraso/lerConfiguracaoDeAtraso';
import { ehRegistro } from './ehRegistro';
import { lerConfiguracaoDeExclusao } from './exclusao/lerConfiguracaoDeExclusao';
import { lerConfiguracaoDeMensagem } from './mensagem/lerConfiguracaoDeMensagem';

/**
 * Lê a configuração inteira do usuário, validando cada opção uma única vez.
 *
 * Não devolve `Resultado`: sempre produz uma configuração utilizável. Cada opção ausente ou inválida cai no valor
 * padrão, e os erros das inválidas vêm junto, para o chamador avisar o usuário. Se o valor bruto nem é um objeto, o
 * resultado é a configuração padrão completa mais um erro.
 *
 * @param bruta - a configuração como chegou do editor, sem nenhuma garantia de forma
 * @returns a configuração completa e os erros encontrados
 */
export function lerConfiguracaoDaExtensao(bruta: unknown): LeituraDaConfiguracao {
	const raiz: ValorComErros<Registro, ConfiguracaoMalFormada> = ehRegistro(bruta)
		? { valor: bruta, erros: [] }
		: { valor: {}, erros: [{ tipo: 'configuracaoMalFormada', recebido: bruta }] };
	const mensagem = lerConfiguracaoDeMensagem(raiz.valor['mensagem']);
	const exclusao = lerConfiguracaoDeExclusao(raiz.valor['exclusao']);
	const atraso = lerConfiguracaoDeAtraso(raiz.valor['atraso']);
	return {
		configuracao: { mensagem: mensagem.valor, exclusao: exclusao.valor, atraso: atraso.valor },
		erros: [...raiz.erros, ...mensagem.erros, ...exclusao.erros, ...atraso.erros],
	};
}
