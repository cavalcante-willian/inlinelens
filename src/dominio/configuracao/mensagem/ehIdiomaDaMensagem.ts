import { IDIOMAS_DA_MENSAGEM } from './IDIOMAS_DA_MENSAGEM';
import type { IdiomaDaMensagem } from './IdiomaDaMensagem';

/**
 * Diz se um valor desconhecido é um dos idiomas que a opção `mensagem.idioma` aceita.
 *
 * @param valor - o valor a examinar, como chegou do editor
 * @returns `true` quando o valor é exatamente um dos idiomas, o que também o estreita para esse tipo
 */
export function ehIdiomaDaMensagem(valor: unknown): valor is IdiomaDaMensagem {
	return IDIOMAS_DA_MENSAGEM.some(idioma => idioma === valor);
}
