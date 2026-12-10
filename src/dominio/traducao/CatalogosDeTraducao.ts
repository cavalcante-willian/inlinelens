import type { CatalogoDeTraducao } from './CatalogoDeTraducao';

/**
 * Os catálogos de tradução em uso, por fonte de diagnósticos (o `fonte` do diagnóstico, como `ts`), todos na mesma
 * língua. Uma fonte sem entrada não tem tradução, e as mensagens dela aparecem no idioma original.
 */
export type CatalogosDeTraducao = ReadonlyMap<string, CatalogoDeTraducao>;
