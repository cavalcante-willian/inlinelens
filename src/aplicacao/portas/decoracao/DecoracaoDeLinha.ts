import type { Severidade } from '@/dominio/diagnostico/Severidade';
import type { Linha } from '@/dominio/valor/Linha';

/**
 * O que desenhar numa linha com problema: o realce, na cor da severidade, e a mensagem ao fim dela quando há.
 *
 * Carrega só o que varia de linha para linha e é indispensável. O editor cria um estilo para cada combinação distinta
 * de opções de instância, então dado por problema (uma cor calculada, uma margem diferente em cada linha) faria o
 * número de estilos crescer com o número de problemas. Por isso `texto` e `margem` são omitidos, e não esvaziados,
 * quando não se aplicam: um objeto de opções vazio ainda cria um estilo.
 */
export interface DecoracaoDeLinha {
	readonly linha: Linha;
	readonly severidade: Severidade;
	/** A mensagem ao fim da linha; ausente quando a linha mantém só o realce, como acima do limite de mensagens. */
	readonly texto?: string;
	/** A distância entre o fim da linha e a mensagem, como medida de CSS; ausente quando o padrão basta. */
	readonly margem?: string;
}
