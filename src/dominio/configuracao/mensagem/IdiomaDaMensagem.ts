import type { IDIOMAS_DA_MENSAGEM } from './IDIOMAS_DA_MENSAGEM';

/** Um dos idiomas que a opção `mensagem.idioma` aceita. */
export type IdiomaDaMensagem = (typeof IDIOMAS_DA_MENSAGEM)[number];
