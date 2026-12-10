/**
 * A pasta de `catalogos/` que guarda os modelos de cada fonte de diagnósticos que tem tradução, pelo `fonte` que o
 * diagnóstico traz.
 *
 * O diagnóstico do TypeScript e do JavaScript vem com a fonte `ts`, e os modelos dele estão em `catalogos/typescript/`.
 * Uma fonte nova com catálogo entra aqui, junto da pasta dela.
 */
export const PASTA_DO_CATALOGO_POR_FONTE: ReadonlyMap<string, string> = new Map([['ts', 'typescript']]);
