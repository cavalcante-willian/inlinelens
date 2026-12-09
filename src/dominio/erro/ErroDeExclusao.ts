import type { DiagnosticoNaoExcluivel } from './DiagnosticoNaoExcluivel';
import type { ErroDeEscrita } from './ErroDeEscrita';

/**
 * Tudo o que pode impedir a exclusão de um problema: o diagnóstico não dá uma regra, ou a gravação da regra falhou.
 *
 * Quem consome decide pela variante (`tipo`), então acrescentar uma variante aqui obriga a descrevê-la ao usuário.
 */
export type ErroDeExclusao = DiagnosticoNaoExcluivel | ErroDeEscrita;
