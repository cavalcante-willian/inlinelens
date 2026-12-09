import type { Descartavel } from '@/aplicacao/concorrencia/Descartavel';
import type { DesenhistaDeDecoracoes } from '@/aplicacao/portas/decoracao/DesenhistaDeDecoracoes';

/**
 * Os dois objetos de um desenhista, sobre os mesmos tipos de decoração: o que desenha e o que os libera.
 *
 * Ficam separados porque cada um tem um só comportamento e uma só razão para mudar: quem recebe o desenhista não ganha
 * o poder de liberar os tipos, e quem libera não desenha. O dono (a composição) guarda o `descartavel` e entrega o
 * `desenhista` a quem atualiza as decorações.
 */
export interface DesenhistaCriado {
	/** A porta que a aplicação usa para mostrar as decorações de um documento. */
	readonly desenhista: DesenhistaDeDecoracoes;
	/** O que libera os tipos de decoração, quando o dono é descartado. */
	readonly descartavel: Descartavel;
}
