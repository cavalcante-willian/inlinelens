/**
 * A gravidade de um diagnóstico, da mais alta para a mais baixa: `erro`, `aviso`, `informacao` e `dica`.
 *
 * É o vocabulário do domínio; o número que a API do editor usa para a mesma ideia existe só no adaptador, que o
 * converte.
 */
export type Severidade = 'erro' | 'aviso' | 'informacao' | 'dica';
