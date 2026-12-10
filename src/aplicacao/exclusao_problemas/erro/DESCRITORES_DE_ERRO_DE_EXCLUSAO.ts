import type { ErroDeExclusao } from '@/dominio/erro/ErroDeExclusao';

import { descreverConfiguracaoRecusada } from './descreverConfiguracaoRecusada';
import { descreverDiagnosticoNaoExcluivel } from './descreverDiagnosticoNaoExcluivel';
import { descreverSemEditorAtivo } from './descreverSemEditorAtivo';
import { descreverSemProblemaNaLinha } from './descreverSemProblemaNaLinha';

/**
 * Qual função descreve cada variante de `ErroDeExclusao`.
 *
 * É só o mapa de variante para função, sem texto: cada mensagem mora no arquivo da própria função. O tipo obriga a ter
 * uma entrada para cada variante, então acrescentar uma variante a `ErroDeExclusao` sem descrição quebra a compilação.
 */
export const DESCRITORES_DE_ERRO_DE_EXCLUSAO: {
	readonly [T in ErroDeExclusao['tipo']]: (erro: Extract<ErroDeExclusao, { tipo: T }>) => string;
} = {
	configuracaoRecusadaPeloEditor: descreverConfiguracaoRecusada,
	diagnosticoNaoExcluivel: descreverDiagnosticoNaoExcluivel,
	semEditorAtivo: descreverSemEditorAtivo,
	semProblemaNaLinha: descreverSemProblemaNaLinha,
};
