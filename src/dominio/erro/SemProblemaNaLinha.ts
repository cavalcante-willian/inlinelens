/**
 * A linha do cursor não mostra nenhum problema: não há diagnóstico nela, ou as regras de exclusão escondem todos.
 *
 * É uma situação esperada, e não um defeito. O chamador deve avisar o usuário de que nada foi alterado.
 */
export interface SemProblemaNaLinha {
	readonly tipo: 'semProblemaNaLinha';
}
