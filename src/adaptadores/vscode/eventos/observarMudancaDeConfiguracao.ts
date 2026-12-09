import { workspace } from 'vscode';

import { protegerCallbackDoEditor } from '@/adaptadores/vscode/fronteira/protegerCallbackDoEditor';
import type { Descartavel } from '@/aplicacao/concorrencia/Descartavel';

import type { DependenciasDoObservadorDeConfiguracao } from './DependenciasDoObservadorDeConfiguracao';

/**
 * Observa a mudança da configuração do editor e avisa quando ela atinge a seção da extensão.
 *
 * O editor avisa de toda mudança de configuração, de qualquer extensão; só a que atinge a seção observada chama
 * `aoMudar`. O callback é protegido por {@link protegerCallbackDoEditor}: uma falha vai ao log de erro, com a causa, e
 * o observador continua ativo.
 *
 * @param dependencias - a seção, o que fazer quando ela muda e a porta de log de erro
 * @returns o descartável que deixa de observar
 */
export function observarMudancaDeConfiguracao(dependencias: DependenciasDoObservadorDeConfiguracao): Descartavel {
	return workspace.onDidChangeConfiguration(
		protegerCallbackDoEditor(
			evento => {
				if (evento.affectsConfiguration(dependencias.secao)) dependencias.aoMudar();
			},
			causa => {
				dependencias.registradorDeErro.erro('Falha ao tratar a mudança da configuração', causa);
			},
		),
	);
}
