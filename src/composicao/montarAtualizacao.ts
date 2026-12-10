import type { Descartavel } from '@/aplicacao/concorrencia/Descartavel';
import type { SerializadorDeOperacoes } from '@/aplicacao/concorrencia/SerializadorDeOperacoes';
import type { FiltroDeAvisoRepetido } from '@/aplicacao/configuracao/FiltroDeAvisoRepetido';
import type { FonteDeCatalogosDeTraducao } from '@/aplicacao/portas/traducao/FonteDeCatalogosDeTraducao';
import type { CatalogoDeTraducao } from '@/dominio/traducao/CatalogoDeTraducao';

import type { LogCriado } from './LogCriado';
import { carregarCatalogosDaExtensao } from './carregarCatalogosDaExtensao';
import { carregarConfiguracaoDaExtensao } from './carregarConfiguracaoDaExtensao';
import { criarAtrasoDaExtensao } from './criarAtrasoDaExtensao';
import { criarDecoracaoDaExtensao } from './criarDecoracaoDaExtensao';
import { juntarDescartaveis } from './juntarDescartaveis';
import { observarEditorDaExtensao } from './observarEditorDaExtensao';
import { registrarComandosDaExtensao } from './registrarComandosDaExtensao';

/**
 * Monta o que depende da configuração: lê a configuração, cria o desenho e o atraso, liga o que o editor faz à
 * atualização, registra os comandos e inicia a carga dos catálogos de tradução, que ao concluir pede a primeira
 * atualização dos documentos já visíveis.
 *
 * A primeira atualização existe porque os diagnósticos que já estão no editor quando isto é montado não geram evento
 * nenhum. Ela espera a carga dos catálogos, para a mensagem não aparecer em inglês e logo depois em português, e passa
 * pelo atraso, como qualquer outra, e por isso só desenha depois da espera. Montar de novo, depois de a configuração
 * mudar, refaz tudo com os valores novos, inclusive o idioma, e o desenho começa do zero: o conjunto de decorações é
 * novo, e por isso todo documento visível é desenhado outra vez.
 *
 * @param log - onde registrar; vive mais que esta montagem
 * @param filtro - lembra o último aviso de configuração mostrado; vive mais que esta montagem, para o mesmo erro não
 *   ser avisado de novo a cada mudança de configuração
 * @param serializador - a fila das escritas na configuração; vive mais que esta montagem, para duas exclusões
 *   seguidas não se intercalarem, ainda que uma recarga aconteça entre elas
 * @param fonteDeCatalogos - de onde vêm os catálogos de tradução; não tem estado, e vive mais que esta montagem
 * @returns o descartável que desmonta tudo, na ordem inversa da montagem
 */
export function montarAtualizacao(
	log: LogCriado,
	filtro: FiltroDeAvisoRepetido,
	serializador: SerializadorDeOperacoes,
	fonteDeCatalogos: FonteDeCatalogosDeTraducao,
): Descartavel {
	const carregada = carregarConfiguracaoDaExtensao(log, filtro);
	const catalogos = new Map<string, CatalogoDeTraducao>();
	const decoracao = criarDecoracaoDaExtensao(log, catalogos);
	const atraso = criarAtrasoDaExtensao(carregada, decoracao, log);
	const observadores = observarEditorDaExtensao(atraso, decoracao, log);
	const comandos = registrarComandosDaExtensao(carregada, decoracao, log, serializador);
	const carga = carregarCatalogosDaExtensao({ carregada, catalogos, fonte: fonteDeCatalogos, atraso, log });

	return juntarDescartaveis([decoracao.descartavel, atraso.descartavel, observadores, comandos, carga]);
}
