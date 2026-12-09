import { window } from 'vscode';

import { protegerCallbackDoEditor } from '@/adaptadores/vscode/fronteira/protegerCallbackDoEditor';
import type { Descartavel } from '@/aplicacao/concorrencia/Descartavel';

import type { DependenciasDoObservadorDeEditoresVisiveis } from './DependenciasDoObservadorDeEditoresVisiveis';

/**
 * Observa a mudança do conjunto de editores visíveis e avisa quando ela acontece.
 *
 * Um editor que aparece, desaparece ou é dividido começa sem decorações, mesmo que o documento dele já as tivesse em
 * outro editor. O observador só traduz o evento: o que fazer com isso é de quem reage. O callback é protegido por
 * {@link protegerCallbackDoEditor}: uma falha vai ao log de erro, com a causa, e o observador continua ativo.
 *
 * @param dependencias - o que fazer quando os editores mudam e a porta de log de erro
 * @returns o descartável que deixa de observar
 */
export function observarMudancaDeEditoresVisiveis(
	dependencias: DependenciasDoObservadorDeEditoresVisiveis,
): Descartavel {
	return window.onDidChangeVisibleTextEditors(
		protegerCallbackDoEditor(
			() => {
				dependencias.aoMudar();
			},
			causa => {
				dependencias.registradorDeErro.erro('Falha ao tratar a mudança dos editores visíveis', causa);
			},
		),
	);
}
