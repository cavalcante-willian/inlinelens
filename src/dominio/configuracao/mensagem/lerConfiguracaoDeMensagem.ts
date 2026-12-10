import { CONFIGURACAO_PADRAO } from '@/dominio/configuracao/CONFIGURACAO_PADRAO';
import type { ValorComErros } from '@/dominio/configuracao/ValorComErros';
import { criarLeitorDeOpcoes } from '@/dominio/configuracao/criarLeitorDeOpcoes';
import { lerGrupo } from '@/dominio/configuracao/lerGrupo';
import { lerInteiroAPartirDe } from '@/dominio/configuracao/lerInteiroAPartirDe';
import { lerTextoNaoVazio } from '@/dominio/configuracao/lerTextoNaoVazio';
import type { ErroDeConfiguracao } from '@/dominio/erro/ErroDeConfiguracao';

import type { ConfiguracaoDeMensagem } from './ConfiguracaoDeMensagem';
import { lerIdioma } from './lerIdioma';
import { lerMargem } from './lerMargem';

/**
 * Lê o grupo de opções da mensagem.
 *
 * Cada opção é lida por si: a que está ausente ou inválida cai no valor padrão e as demais valem normalmente.
 *
 * @param bruto - o valor do grupo `mensagem` como chegou, ou `undefined` quando o usuário não o definiu
 * @returns a configuração completa e os erros das opções que foram ignoradas
 */
export function lerConfiguracaoDeMensagem(bruto: unknown): ValorComErros<ConfiguracaoDeMensagem, ErroDeConfiguracao> {
	const padrao = CONFIGURACAO_PADRAO.mensagem;
	const grupo = lerGrupo(bruto, 'mensagem');
	const ler = criarLeitorDeOpcoes(grupo.valor, 'mensagem');
	const modelo = ler('modelo', lerTextoNaoVazio, padrao.modelo);
	const maximoDeCaracteres = ler('maximoDeCaracteres', lerInteiroAPartirDe(1), padrao.maximoDeCaracteres);
	const maximoDeMensagens = ler('maximoDeMensagens', lerInteiroAPartirDe(0), padrao.maximoDeMensagens);
	const margem = ler('margem', lerMargem, padrao.margem);
	const idioma = ler('idioma', lerIdioma, padrao.idioma);
	return {
		valor: {
			modelo: modelo.valor,
			maximoDeCaracteres: maximoDeCaracteres.valor,
			maximoDeMensagens: maximoDeMensagens.valor,
			margem: margem.valor,
			idioma: idioma.valor,
		},
		erros: [
			...grupo.erros,
			...modelo.erros,
			...maximoDeCaracteres.erros,
			...maximoDeMensagens.erros,
			...margem.erros,
			...idioma.erros,
		],
	};
}
