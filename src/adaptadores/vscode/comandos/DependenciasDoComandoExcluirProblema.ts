import type { RegistradorDeErro } from '@/aplicacao/portas/log/RegistradorDeErro';

/**
 * Do que o registro do comando de excluir o problema precisa: o que executar e onde registrar a falha.
 *
 * É a lista de dependências, separada do que o registro faz. A composição monta o objeto a cada montagem.
 */
export interface DependenciasDoComandoExcluirProblema {
	/** O que o comando faz quando o usuário o aciona; não recebe argumento, porque o cursor é lido na hora. */
	readonly aoExecutar: () => Promise<void>;
	/** Onde registrar a falha inesperada do comando, com a causa original. */
	readonly registradorDeErro: RegistradorDeErro;
}
