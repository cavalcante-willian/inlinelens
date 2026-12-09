import { workspace } from 'vscode';

import { protegerCallbackDoEditor } from '@/adaptadores/vscode/fronteira/protegerCallbackDoEditor';
import type { Descartavel } from '@/aplicacao/concorrencia/Descartavel';

import type { DependenciasDoObservadorDeFechamento } from './DependenciasDoObservadorDeFechamento';
import { listarDocumentosDoEvento } from './listarDocumentosDoEvento';

/**
 * Observa o fechamento de um documento e entrega o documento fechado a quem reage.
 *
 * O editor entrega o documento como objeto dele; o que circula no código é a forma textual do endereço, e a conversão
 * é de {@link listarDocumentosDoEvento}, que descarta e registra o endereço que não vira documento. O callback é
 * protegido por {@link protegerCallbackDoEditor}: uma falha vai ao log de erro, com a causa, e o observador continua
 * ativo.
 *
 * @param dependencias - o que fazer com o documento fechado e as portas de aviso e de erro
 * @returns o descartável que deixa de observar
 */
export function observarFechamentoDeDocumento(dependencias: DependenciasDoObservadorDeFechamento): Descartavel {
	return workspace.onDidCloseTextDocument(
		protegerCallbackDoEditor(
			documentoDoEditor => {
				listarDocumentosDoEvento(dependencias.registradorDeAviso, [documentoDoEditor.uri]).forEach(
					dependencias.aoFechar,
				);
			},
			causa => {
				dependencias.registradorDeErro.erro('Falha ao tratar o fechamento do documento', causa);
			},
		),
	);
}
