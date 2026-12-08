import type { Diagnostico } from '@/dominio/diagnostico/Diagnostico';

import { linhaDe } from '@teste/fixtures/valor/linhaDe';

/**
 * Fabrica um `Diagnostico` válido para um teste, com valores padrão que cada teste sobrescreve só no que importa.
 *
 * @param sobrescritas - os campos que o teste quer diferentes do padrão
 * @returns um erro na linha 0, com a mensagem `mensagem`
 */
export function construirDiagnostico(sobrescritas: Partial<Diagnostico> = {}): Diagnostico {
	return {
		linhaInicial: linhaDe(0),
		linhaFinal: linhaDe(0),
		severidade: 'erro',
		mensagem: 'mensagem',
		...sobrescritas,
	};
}
