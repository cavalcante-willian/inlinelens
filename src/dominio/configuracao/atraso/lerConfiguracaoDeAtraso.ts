import { CONFIGURACAO_PADRAO } from '@/dominio/configuracao/CONFIGURACAO_PADRAO';
import type { ValorComErros } from '@/dominio/configuracao/ValorComErros';
import { criarLeitorDeOpcoes } from '@/dominio/configuracao/criarLeitorDeOpcoes';
import { lerGrupo } from '@/dominio/configuracao/lerGrupo';
import { lerInteiroAPartirDe } from '@/dominio/configuracao/lerInteiroAPartirDe';
import type { ErroDeConfiguracao } from '@/dominio/erro/ErroDeConfiguracao';

import type { ConfiguracaoDeAtraso } from './ConfiguracaoDeAtraso';

/**
 * Lê o grupo de opções de atraso.
 *
 * @param bruto - o valor do grupo `atraso` como chegou, ou `undefined` quando o usuário não o definiu
 * @returns a configuração completa e os erros das opções que foram ignoradas
 */
export function lerConfiguracaoDeAtraso(bruto: unknown): ValorComErros<ConfiguracaoDeAtraso, ErroDeConfiguracao> {
	const grupo = lerGrupo(bruto, 'atraso');
	const ler = criarLeitorDeOpcoes(grupo.valor, 'atraso');
	const atrasoEmMs = ler('atrasoEmMs', lerInteiroAPartirDe(0), CONFIGURACAO_PADRAO.atraso.atrasoEmMs);
	return { valor: { atrasoEmMs: atrasoEmMs.valor }, erros: [...grupo.erros, ...atrasoEmMs.erros] };
}
