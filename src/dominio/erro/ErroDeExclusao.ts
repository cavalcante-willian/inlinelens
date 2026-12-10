import type { DiagnosticoNaoExcluivel } from './DiagnosticoNaoExcluivel';
import type { ErroDeEscrita } from './ErroDeEscrita';
import type { SemEditorAtivo } from './SemEditorAtivo';
import type { SemProblemaNaLinha } from './SemProblemaNaLinha';

/**
 * Tudo o que pode impedir a exclusão de um problema: não haver o que excluir (sem editor ativo, ou sem problema na
 * linha do cursor), o diagnóstico não dar uma regra, ou a gravação da regra falhar.
 *
 * Quem consome decide pela variante (`tipo`), então acrescentar uma variante aqui obriga a descrevê-la ao usuário.
 */
export type ErroDeExclusao = DiagnosticoNaoExcluivel | ErroDeEscrita | SemEditorAtivo | SemProblemaNaLinha;
