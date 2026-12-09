import type { Severidade } from '@/dominio/diagnostico/Severidade';

/**
 * As severidades que têm um tipo de decoração próprio, da mais grave para a menos grave.
 *
 * O desenhista envia o conjunto de cada severidade ao editor, e uma severidade sem decoração recebe uma lista vazia,
 * que limpa o que havia: por isso toda aplicação percorre as quatro, e não só as que aparecem.
 */
export const SEVERIDADES_DESENHADAS: readonly Severidade[] = ['erro', 'aviso', 'informacao', 'dica'];
