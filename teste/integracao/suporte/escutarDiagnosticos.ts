import { type Uri, languages } from 'vscode';

import type { EscutaDeDiagnosticos } from './EscutaDeDiagnosticos';

/**
 * Começa a registrar os eventos de mudança de diagnósticos do editor.
 *
 * @returns a escuta, com os eventos recebidos e o ouvinte a descartar quando o cenário acabar
 */
export function escutarDiagnosticos(): EscutaDeDiagnosticos {
	const eventos: Uri[][] = [];
	const ouvinte = languages.onDidChangeDiagnostics(evento => {
		eventos.push([...evento.uris]);
	});
	return { eventos, ouvinte };
}
