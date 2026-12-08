/**
 * O maior trecho da mensagem, em unidades UTF-16, ao qual uma expressão regular do usuário é aplicada.
 *
 * Uma expressão com retrocesso catastrófico pode travar o processo, que o editor divide com todas as extensões, e o
 * custo cresce com o tamanho do texto. Limitar a entrada reduz a exposição; não a elimina (ver `SEGURANCA.md`).
 */
export const LIMITE_DE_TEXTO_PARA_EXPRESSAO = 1000;
