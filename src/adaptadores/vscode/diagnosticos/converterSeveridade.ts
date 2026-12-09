import type { Severidade } from '@/dominio/diagnostico/Severidade';

import { SEVERIDADE_POR_VALOR_DO_EDITOR } from './SEVERIDADE_POR_VALOR_DO_EDITOR';

/**
 * Converte a severidade que o editor entrega na `Severidade` do domínio.
 *
 * Um valor que a tabela não conhece, como o de uma severidade que uma versão futura do editor acrescente, vira
 * `informacao`: um valor seguro, definido aqui, na fronteira, em vez de deixar passar um `undefined` para dentro da
 * aplicação.
 *
 * @param severidade - o valor numérico de `DiagnosticSeverity`, como o editor o entregou
 * @returns a severidade do domínio, ou `informacao` quando o valor não é conhecido
 */
export function converterSeveridade(severidade: number): Severidade {
	return SEVERIDADE_POR_VALOR_DO_EDITOR[severidade] ?? 'informacao';
}
