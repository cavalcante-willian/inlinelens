import { garantirPresente } from '@/dominio/invariante/garantirPresente';

import type { Diagnostico } from './Diagnostico';
import type { GrupoPorLinha } from './GrupoPorLinha';

/**
 * Acha o diagnóstico que representa a linha: o mais grave dela.
 *
 * Não ordena nada: os diagnósticos de um `GrupoPorLinha` já vêm em ordem de gravidade, do erro para a dica, então o
 * mais grave é o primeiro. Um grupo nunca é vazio, porque só nasce de um diagnóstico.
 *
 * @param grupo - os diagnósticos de uma mesma linha, já ordenados por gravidade
 * @returns o primeiro diagnóstico do grupo
 * @throws `Error` de invariante violada, se o grupo vier vazio: é um defeito de quem o montou
 */
export function acharDiagnosticoMaisGrave(grupo: GrupoPorLinha): Diagnostico {
	return garantirPresente(grupo.diagnosticos[0], 'um grupo por linha tem ao menos um diagnóstico');
}
