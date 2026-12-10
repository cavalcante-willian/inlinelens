/**
 * Não há um editor de texto ativo, e a ação que o usuário pediu depende de um: excluir o problema da linha do cursor.
 *
 * É uma situação esperada, e não um defeito. O chamador deve avisar o usuário de que nada foi alterado.
 */
export interface SemEditorAtivo {
	readonly tipo: 'semEditorAtivo';
}
