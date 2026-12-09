import type { Diagnostico } from '@/dominio/diagnostico/Diagnostico';
import type { GrupoPorLinha } from '@/dominio/diagnostico/GrupoPorLinha';

import { linhaDe } from '@teste/fixtures/valor/linhaDe';

import { construirDiagnostico } from './construirDiagnostico';

/**
 * Fabrica um `GrupoPorLinha` para um teste, na linha informada.
 *
 * @param numeroDaLinha - o número da linha, de base zero
 * @param diagnosticos - os diagnósticos da linha, já na ordem desejada; por padrão, um diagnóstico válido qualquer
 * @returns o grupo daquela linha
 */
export function construirGrupoPorLinha(
	numeroDaLinha: number,
	diagnosticos: readonly Diagnostico[] = [construirDiagnostico()],
): GrupoPorLinha {
	return { linha: linhaDe(numeroDaLinha), diagnosticos };
}
