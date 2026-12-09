/**
 * O aviso de que o trabalho em andamento não vale mais, consultado por quem executa trabalho longo.
 *
 * O JavaScript não interrompe uma função em execução, então o cancelamento é cooperativo: quem processa uma coleção
 * grande confere `cancelado` entre as fatias. É a interface própria da extensão para o `CancellationToken` do editor,
 * e o adaptador a preenche a partir dele.
 */
export interface SinalDeCancelamento {
	/** `true` depois que o trabalho foi cancelado; nunca volta a `false`. */
	readonly cancelado: boolean;
}
