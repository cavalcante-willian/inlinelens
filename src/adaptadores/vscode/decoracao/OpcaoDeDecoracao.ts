import type { RenderOptionsDaMensagem } from './RenderOptionsDaMensagem';

/**
 * Uma decoração como o editor a recebe: o intervalo, e as opções de instância só quando há mensagem.
 *
 * O tipo do intervalo é um parâmetro, para o dado poder ser montado em Node, sem a classe do editor.
 */
export interface OpcaoDeDecoracao<I> {
	/** O intervalo da linha, como o editor o espera. */
	readonly range: I;
	/** Ausente quando a linha mantém só o realce, que é do tipo de decoração. */
	readonly renderOptions?: RenderOptionsDaMensagem;
}
