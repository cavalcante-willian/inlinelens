import type { Descartavel } from '@/aplicacao/concorrencia/Descartavel';
import { EmissorDeGeracao } from '@/aplicacao/concorrencia/EmissorDeGeracao';

import type { PedidoDeCargaEmSegundoPlano } from './PedidoDeCargaEmSegundoPlano';
import { carregarCatalogosSemFalhar } from './carregarCatalogosSemFalhar';
import { preencherCatalogos } from './preencherCatalogos';

/**
 * Carrega os catálogos sem bloquear a montagem: preenche o mapa quando a carga termina e avisa que concluiu.
 *
 * A montagem não espera a carga, porque ela lê arquivos. Quem desenha lê o mapa a cada atualização, e por isso o
 * `aoConcluir` existe: ele pede uma atualização nova, que desenha o texto já traduzido. Ele roda também quando a carga
 * falha, para a primeira atualização acontecer mesmo sem catálogo. Se o descartável é liberado antes de a carga
 * terminar, a montagem foi desfeita: nada é preenchido nem chamado.
 *
 * @param pedido - como carregar, onde guardar e o que fazer depois
 * @returns o descartável que cancela o efeito da carga ainda pendente
 */
export function carregarCatalogosEmSegundoPlano(pedido: PedidoDeCargaEmSegundoPlano): Descartavel {
	const emissor = new EmissorDeGeracao();
	const sinal = emissor.abrir();

	void carregarCatalogosSemFalhar(pedido.carregar, pedido.aoFalhar)
		.then(carregados => {
			(sinal.cancelado ? [] : [carregados]).forEach(catalogos => {
				preencherCatalogos(pedido.catalogos, catalogos);
				pedido.aoConcluir();
			});
		})
		.catch(pedido.aoFalhar);

	return {
		dispose: () => {
			emissor.abrir();
		},
	};
}
