import * as desenhistaDoEditor from '@/adaptadores/vscode/decoracao/criarDesenhistaDeDecoracoesDoEditor';
import { criarFonteDeDiagnosticosDoEditor } from '@/adaptadores/vscode/diagnosticos/criarFonteDeDiagnosticosDoEditor';

import type { DecoracaoCriada } from './DecoracaoCriada';
import type { LogCriado } from './LogCriado';

/** O nome completo da fábrica, que com o caminho do import passa de 120 colunas, num nome curto. */
const criarDesenhista = desenhistaDoEditor.criarDesenhistaDeDecoracoesDoEditor;

/**
 * Cria o que atualiza as decorações: a fonte de diagnósticos do editor, o desenhista e as duas memórias, novas, do que
 * já foi desenhado e do que já foi avisado.
 *
 * @param log - onde registrar o documento descartado e o limite de mensagens
 * @returns as dependências do caso de uso e o descartável que libera os tipos de decoração
 */
export function criarDecoracaoDaExtensao(log: LogCriado): DecoracaoCriada {
	const desenhista = criarDesenhista();

	return {
		dependencias: {
			fonte: criarFonteDeDiagnosticosDoEditor(log.registradorDeAviso),
			desenhista: desenhista.desenhista,
			memoria: new Map(),
			registradorDeInfo: log.registradorDeInfo,
			memoriaDoLimite: new Map(),
		},
		descartavel: desenhista.descartavel,
	};
}
