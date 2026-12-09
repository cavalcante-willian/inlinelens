import type { Descartavel } from '@/aplicacao/concorrencia/Descartavel';

/**
 * Os dois objetos de um recurso que pode ser montado de novo: o que o reinicia e o que o libera.
 *
 * Ficam separados porque cada um tem um só comportamento: quem recebe `reiniciar` não ganha o poder de liberar, e quem
 * libera não reinicia. O dono (`montarExtensao`) guarda o `descartavel`.
 */
export interface ReiniciavelCriado {
	/** Libera o que estava montado e monta de novo, lendo o que mudou desde a montagem anterior. */
	readonly reiniciar: () => void;
	/** Libera o que está montado agora, quando o dono é descartado. */
	readonly descartavel: Descartavel;
}
