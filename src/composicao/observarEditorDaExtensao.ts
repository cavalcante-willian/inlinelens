import type { AtrasoCriado } from '@/adaptadores/atraso/AtrasoCriado';
import { observarFechamentoDeDocumento } from '@/adaptadores/vscode/eventos/observarFechamentoDeDocumento';
import { observarMudancaDeDiagnosticos } from '@/adaptadores/vscode/eventos/observarMudancaDeDiagnosticos';
import { observarMudancaDeEditoresVisiveis } from '@/adaptadores/vscode/eventos/observarMudancaDeEditoresVisiveis';
import { observarRolagemDoEditor } from '@/adaptadores/vscode/eventos/observarRolagemDoEditor';
import { listarDocumentosVisiveis } from '@/adaptadores/vscode/visibilidade/listarDocumentosVisiveis';
import type { Descartavel } from '@/aplicacao/concorrencia/Descartavel';

import type { DecoracaoCriada } from './DecoracaoCriada';
import type { LogCriado } from './LogCriado';
import { juntarDescartaveis } from './juntarDescartaveis';
import { reagirAEditoresVisiveis } from './reagirAEditoresVisiveis';
import { reagirAoFechamentoDoDocumento } from './reagirAoFechamentoDoDocumento';

/**
 * Liga o que o editor faz ao que a extensão faz em resposta: diagnósticos e rolagem pedem a atualização do documento,
 * a mudança dos editores visíveis esquece o que foi desenhado e a pede de novo, e o fechamento de um documento o
 * esquece.
 *
 * @param atraso - a estratégia que decide quando atualizar
 * @param decoracao - o que atualiza as decorações, de quem vêm as memórias
 * @param log - onde registrar o documento descartado e a falha de cada reação
 * @returns o descartável que deixa de observar tudo
 */
export function observarEditorDaExtensao(
	atraso: AtrasoCriado,
	decoracao: DecoracaoCriada,
	log: LogCriado,
): Descartavel {
	const { memoria, memoriaDoLimite } = decoracao.dependencias;
	const { registradorDeAviso, registradorDeErro } = log;
	const { estrategia } = atraso;

	return juntarDescartaveis([
		observarMudancaDeDiagnosticos({ estrategia, registradorDeAviso, registradorDeErro }),
		observarRolagemDoEditor({ estrategia, registradorDeAviso, registradorDeErro }),
		observarMudancaDeEditoresVisiveis({
			aoMudar: () => {
				reagirAEditoresVisiveis({
					memoria,
					estrategia,
					listarDocumentosVisiveis: () => listarDocumentosVisiveis(registradorDeAviso),
				});
			},
			registradorDeErro,
		}),
		observarFechamentoDeDocumento({
			aoFechar: documento => {
				reagirAoFechamentoDoDocumento({ memoria, memoriaDoLimite }, documento);
			},
			registradorDeAviso,
			registradorDeErro,
		}),
	]);
}
