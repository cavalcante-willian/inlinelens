import type { Descartavel } from '@/aplicacao/concorrencia/Descartavel';
import type { EstrategiaDeAtraso } from '@/aplicacao/portas/atraso/EstrategiaDeAtraso';

/**
 * Os dois objetos de um atraso, sobre o mesmo estado: o que decide quando atualizar e o que libera o temporizador.
 *
 * Ficam separados porque cada um tem um só comportamento e uma só razão para mudar: quem recebe a estratégia não
 * ganha o poder de descartar, e quem descarta não agenda. O dono do atraso (a composição) guarda o `descartavel` e
 * entrega a `estrategia` a quem observa o editor.
 */
export interface AtrasoCriado {
	/** A porta que a aplicação usa para avisar que diagnósticos mudaram. */
	readonly estrategia: EstrategiaDeAtraso;
	/** O que cancela o temporizador e esquece os pendentes, quando o dono é descartado. */
	readonly descartavel: Descartavel;
}
