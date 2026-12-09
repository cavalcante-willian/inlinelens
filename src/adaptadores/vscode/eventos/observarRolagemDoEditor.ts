import { window } from 'vscode';

import { protegerCallbackDoEditor } from '@/adaptadores/vscode/fronteira/protegerCallbackDoEditor';
import type { Descartavel } from '@/aplicacao/concorrencia/Descartavel';

import type { DependenciasDoObservadorDeRolagem } from './DependenciasDoObservadorDeRolagem';
import { listarDocumentosDoEvento } from './listarDocumentosDoEvento';

/**
 * Observa a rolagem do editor e avisa a estratégia do documento cujo trecho visível mudou.
 *
 * O trecho visível decide em quais linhas o texto da mensagem é desenhado quando o documento passa do limite de
 * mensagens, então rolar pode mudar o desenho. O aviso passa pela mesma estratégia de atraso dos diagnósticos, que
 * funde a rolagem contínua numa só atualização depois que ela para. O callback é protegido por
 * {@link protegerCallbackDoEditor}: uma falha vai ao log de erro, com a causa, e o observador continua ativo.
 *
 * @param dependencias - a estratégia e as portas de aviso e de erro
 * @returns o descartável que deixa de observar
 */
export function observarRolagemDoEditor(dependencias: DependenciasDoObservadorDeRolagem): Descartavel {
	return window.onDidChangeTextEditorVisibleRanges(
		protegerCallbackDoEditor(
			evento => {
				const documentos = listarDocumentosDoEvento(dependencias.registradorDeAviso, [
					evento.textEditor.document.uri,
				]);
				dependencias.estrategia.aoMudarDiagnosticos(documentos);
			},
			causa => {
				dependencias.registradorDeErro.erro('Falha ao tratar a rolagem do editor', causa);
			},
		),
	);
}
