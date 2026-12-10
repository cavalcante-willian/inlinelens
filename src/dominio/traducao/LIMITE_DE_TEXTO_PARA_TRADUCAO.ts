/**
 * O tamanho máximo, em caracteres, de uma linha de mensagem que o tradutor tenta traduzir.
 *
 * Uma linha maior fica como veio. A mensagem é mostrada cortada no máximo de caracteres da configuração, que por padrão
 * é bem menor, então traduzir o que passa disso custaria uma busca em todo o catálogo para um texto que nem aparece
 * inteiro.
 */
export const LIMITE_DE_TEXTO_PARA_TRADUCAO = 2000;
