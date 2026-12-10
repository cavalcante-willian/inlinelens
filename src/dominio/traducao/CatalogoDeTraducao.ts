import type { ModeloCompilado } from './ModeloCompilado';

/**
 * Os modelos de uma fonte de diagnósticos numa língua, por código do diagnóstico.
 *
 * É um `Map`, e não um objeto: o código vem do editor e pode ser qualquer texto, inclusive `constructor`, que um
 * objeto comum responderia com a função do protótipo. Os modelos já vêm compilados, para a busca não compilar nada a
 * cada mensagem.
 */
export type CatalogoDeTraducao = ReadonlyMap<string, ModeloCompilado>;
