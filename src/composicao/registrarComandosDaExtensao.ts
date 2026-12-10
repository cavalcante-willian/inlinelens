import { window } from 'vscode';

import { registrarComandoExcluirProblema } from '@/adaptadores/vscode/comandos/registrarComandoExcluirProblema';
import * as escritorDoEditor from '@/adaptadores/vscode/configuracao/criarEscritorDeConfiguracaoDoEditor';
import { criarLeitorDoCursorDoEditor } from '@/adaptadores/vscode/cursor/criarLeitorDoCursorDoEditor';
import { criarNotificadorDeErro } from '@/adaptadores/vscode/notificacao/criarNotificadorDeErro';
import type { Descartavel } from '@/aplicacao/concorrencia/Descartavel';
import type { SerializadorDeOperacoes } from '@/aplicacao/concorrencia/SerializadorDeOperacoes';
import type { ConfiguracaoCarregada } from '@/aplicacao/configuracao/ConfiguracaoCarregada';
import { excluirProblemaDaLinha } from '@/aplicacao/exclusao_problemas/excluirProblemaDaLinha';

import type { DecoracaoCriada } from './DecoracaoCriada';
import type { LogCriado } from './LogCriado';
import { NOME_DA_SECAO_DE_CONFIGURACAO } from './NOME_DA_SECAO_DE_CONFIGURACAO';

/** O nome completo da fábrica, que com o caminho do import passa de 120 colunas, num nome curto. */
const criarEscritor = escritorDoEditor.criarEscritorDeConfiguracaoDoEditor;

/**
 * Registra os comandos da extensão, com o que cada um usa.
 *
 * O comando de excluir o problema da linha usa a fonte de diagnósticos do desenho e as regras de exclusão da
 * configuração vigente, e por isso é registrado de novo a cada montagem. O serializador das gravações vem de fora: ele
 * vive mais que a montagem, para uma exclusão pedida logo antes de uma recarga e outra logo depois não se intercalarem.
 *
 * @param carregada - a configuração vigente, de onde vêm as regras de exclusão
 * @param decoracao - o que atualiza as decorações, de onde vem a fonte de diagnósticos
 * @param log - onde registrar a falha do comando e da exclusão
 * @param serializador - a fila das escritas na configuração
 * @returns o descartável que cancela o registro dos comandos
 */
export function registrarComandosDaExtensao(
	carregada: ConfiguracaoCarregada,
	decoracao: DecoracaoCriada,
	log: LogCriado,
	serializador: SerializadorDeOperacoes,
): Descartavel {
	return registrarComandoExcluirProblema({
		aoExecutar: () =>
			excluirProblemaDaLinha({
				escritor: criarEscritor(NOME_DA_SECAO_DE_CONFIGURACAO),
				serializador,
				registradorDeErro: log.registradorDeErro,
				notificadorDeErro: criarNotificadorDeErro(window),
				leitorDoCursor: criarLeitorDoCursorDoEditor(),
				fonte: decoracao.dependencias.fonte,
				regrasDeExclusao: carregada.regrasDeExclusao,
			}),
		registradorDeErro: log.registradorDeErro,
	});
}
