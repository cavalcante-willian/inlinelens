import { languages } from 'vscode';

import { protegerCallbackDoEditor } from '@/adaptadores/vscode/fronteira/protegerCallbackDoEditor';
import type { Descartavel } from '@/aplicacao/concorrencia/Descartavel';

import type { DependenciasDoObservadorDeDiagnosticos } from './DependenciasDoObservadorDeDiagnosticos';
import { listarDocumentosDoEvento } from './listarDocumentosDoEvento';

/**
 * Começa a observar a mudança de diagnósticos do editor e avisa a estratégia de atraso dos documentos afetados.
 *
 * O observador só traduz o evento: converte os endereços em `Documento` e chama a estratégia, que decide quando a
 * atualização acontece. Como o editor chama o callback, ele passa por `protegerCallbackDoEditor`: uma falha inesperada
 * é registrada com a causa, sem notificar o usuário, e nunca chega ao editor.
 *
 * @param dependencias - a estratégia a avisar e as portas de log
 * @returns o que cancela a observação, a ser guardado pelo dono
 */
export function observarMudancaDeDiagnosticos(dependencias: DependenciasDoObservadorDeDiagnosticos): Descartavel {
	return languages.onDidChangeDiagnostics(
		protegerCallbackDoEditor(
			evento => {
				const documentos = listarDocumentosDoEvento(dependencias.registradorDeAviso, evento.uris);
				dependencias.estrategia.aoMudarDiagnosticos(documentos);
			},
			causa => {
				dependencias.registradorDeErro.erro('Falha ao tratar a mudança de diagnósticos', causa);
			},
		),
	);
}
