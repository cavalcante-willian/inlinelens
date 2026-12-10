/**
 * Os idiomas que a opção `mensagem.idioma` aceita, na ordem em que o manifesto os lista.
 *
 * `original` mostra a mensagem como a fonte a publicou, sem tradução. Os demais são o nome do catálogo de tradução da
 * língua, o mesmo que o arquivo dele leva (`pt-br` é `catalogos/<fonte>/pt-br.json`). Um idioma novo entra aqui junto
 * do catálogo e da opção no manifesto, que um teste confere.
 */
export const IDIOMAS_DA_MENSAGEM = ['pt-br', 'original'] as const;
