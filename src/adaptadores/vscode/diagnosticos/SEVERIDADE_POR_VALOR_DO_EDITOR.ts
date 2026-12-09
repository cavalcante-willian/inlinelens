import type { Severidade } from '@/dominio/diagnostico/Severidade';

/**
 * A `Severidade` do domínio para cada valor numérico de `DiagnosticSeverity` do editor.
 *
 * O editor numera as severidades (`0` erro, `1` aviso, `2` informação, `3` dica), e o domínio usa uma união de
 * textos. É dado puro, sem lógica, e por isso não importa `vscode`: a tabela é conferida em teste unitário.
 */
export const SEVERIDADE_POR_VALOR_DO_EDITOR: Readonly<Record<number, Severidade>> = {
	0: 'erro',
	1: 'aviso',
	2: 'informacao',
	3: 'dica',
};
