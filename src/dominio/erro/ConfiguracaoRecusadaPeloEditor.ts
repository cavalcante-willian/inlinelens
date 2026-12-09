/**
 * O editor recusou gravar a configuração: a ação que o usuário pediu não foi feita.
 *
 * É uma falha esperada de uma operação de escrita (a configuração pode estar bloqueada, o arquivo pode não ser
 * gravável), e não um defeito. Quem tenta a escrita a recebe como dado, para avisar o usuário com uma mensagem de
 * erro visível.
 */
export interface ConfiguracaoRecusadaPeloEditor {
	readonly tipo: 'configuracaoRecusadaPeloEditor';
	/** A causa que o editor informou, em texto; serve a quem diagnostica, e nunca é mostrada como está ao usuário. */
	readonly motivo: string;
}
