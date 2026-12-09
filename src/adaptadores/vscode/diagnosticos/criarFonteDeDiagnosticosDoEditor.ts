import { Uri, languages } from 'vscode';

import type { FonteDeDiagnosticos } from '@/aplicacao/portas/diagnosticos/FonteDeDiagnosticos';
import type { RegistradorDeAviso } from '@/aplicacao/portas/log/RegistradorDeAviso';

import { listarDiagnosticosConvertidos } from './listarDiagnosticosConvertidos';

/**
 * Cria a fonte de diagnósticos que lê do editor.
 *
 * A porta recebe o `Documento`, que é a forma textual da `Uri`, e o editor consulta por `Uri`: a `Uri` volta de
 * `Uri.parse`, que lê de volta o que `toString` escreveu. A consulta é sempre de um documento, e não do projeto
 * inteiro. É o único ponto que chama `languages.getDiagnostics`.
 *
 * @param registrador - a porta de log do nível de aviso, para o diagnóstico descartado
 * @returns a fonte, que traduz cada diagnóstico do editor para o do domínio
 */
export function criarFonteDeDiagnosticosDoEditor(registrador: RegistradorDeAviso): FonteDeDiagnosticos {
	return {
		obter: documento => listarDiagnosticosConvertidos(registrador, languages.getDiagnostics(Uri.parse(documento))),
	};
}
