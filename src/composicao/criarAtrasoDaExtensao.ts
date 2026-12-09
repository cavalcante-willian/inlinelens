import type { AtrasoCriado } from '@/adaptadores/atraso/AtrasoCriado';
import { criarAtrasoComDebounce } from '@/adaptadores/atraso/criarAtrasoComDebounce';
import { protegerCallbackDoEditor } from '@/adaptadores/vscode/fronteira/protegerCallbackDoEditor';
import { lerAreaVisivelDoDocumento } from '@/adaptadores/vscode/visibilidade/lerAreaVisivelDoDocumento';
import type { ConfiguracaoCarregada } from '@/aplicacao/configuracao/ConfiguracaoCarregada';

import type { DecoracaoCriada } from './DecoracaoCriada';
import type { LogCriado } from './LogCriado';
import { atualizarDocumentosVisiveis } from './atualizarDocumentosVisiveis';

/**
 * Cria o atraso da extensão: espera o intervalo da configuração sem eventos novos e então atualiza os documentos
 * acumulados que estão visíveis.
 *
 * O que o atraso dispara roda num temporizador, fora de qualquer chamada do editor, então é protegido: uma falha vai
 * ao log de erro, com a causa, em vez de ficar sem dono.
 *
 * @param carregada - a configuração vigente, de onde vem a espera
 * @param decoracao - o que atualiza as decorações
 * @param log - onde registrar a falha da atualização
 * @returns a estratégia, para quem observa o editor, e o descartável, para o dono
 */
export function criarAtrasoDaExtensao(
	carregada: ConfiguracaoCarregada,
	decoracao: DecoracaoCriada,
	log: LogCriado,
): AtrasoCriado {
	return criarAtrasoComDebounce(
		carregada.configuracao.atraso.atrasoEmMs,
		protegerCallbackDoEditor(
			documentos => {
				atualizarDocumentosVisiveis(
					{ atualizacao: decoracao.dependencias, carregada, lerAreaVisivel: lerAreaVisivelDoDocumento },
					documentos,
				);
			},
			causa => {
				log.registradorDeErro.erro('Falha ao atualizar as decorações', causa);
			},
		),
	);
}
