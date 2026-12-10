import type { ExtensionContext } from 'vscode';

import { montarExtensao } from '@/composicao/montarExtensao';

/**
 * O ponto de entrada da extensão: o editor o chama uma vez, quando a extensão ativa.
 *
 * Só monta a extensão e entrega o que a desmonta ao editor. Os recursos ficam em `contexto.subscriptions`, que o editor
 * libera quando a extensão é desativada, então a extensão não exporta `deactivate`: ela não teria nada a fazer. O nome
 * `activate` é da API do editor, que exige esse identificador exato na exportação do módulo.
 *
 * @param contexto - o contexto que o editor entrega à extensão; só as `subscriptions` e a pasta da extensão
 *   (`extensionUri`, de onde os catálogos de tradução são lidos) são usadas, e por isso é só isso que o parâmetro pede,
 *   e um objeto com elas basta nos testes
 */
export function activate(contexto: Pick<ExtensionContext, 'subscriptions' | 'extensionUri'>): void {
	contexto.subscriptions.push(montarExtensao(contexto.extensionUri));
}
