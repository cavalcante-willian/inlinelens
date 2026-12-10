import { listarDocumentosVisiveis } from '@/adaptadores/vscode/visibilidade/listarDocumentosVisiveis';
import type { Descartavel } from '@/aplicacao/concorrencia/Descartavel';
import type { SerializadorDeOperacoes } from '@/aplicacao/concorrencia/SerializadorDeOperacoes';
import type { FiltroDeAvisoRepetido } from '@/aplicacao/configuracao/FiltroDeAvisoRepetido';
import type { CatalogoDeTraducao } from '@/dominio/traducao/CatalogoDeTraducao';

import type { LogCriado } from './LogCriado';
import { carregarConfiguracaoDaExtensao } from './carregarConfiguracaoDaExtensao';
import { criarAtrasoDaExtensao } from './criarAtrasoDaExtensao';
import { criarDecoracaoDaExtensao } from './criarDecoracaoDaExtensao';
import { juntarDescartaveis } from './juntarDescartaveis';
import { observarEditorDaExtensao } from './observarEditorDaExtensao';
import { registrarComandosDaExtensao } from './registrarComandosDaExtensao';

/**
 * Monta o que depende da configuração: lê a configuração, cria o desenho e o atraso, liga o que o editor faz à
 * atualização, registra os comandos e pede a primeira atualização dos documentos já visíveis.
 *
 * A primeira atualização existe porque os diagnósticos que já estão no editor quando isto é montado não geram evento
 * nenhum. Ela passa pelo atraso, como qualquer outra, e por isso só desenha depois da espera. Montar de novo, depois de
 * a configuração mudar, refaz tudo com os valores novos, e o desenho começa do zero: o conjunto de decorações é novo, e
 * por isso todo documento visível é desenhado outra vez.
 *
 * @param log - onde registrar; vive mais que esta montagem
 * @param filtro - lembra o último aviso de configuração mostrado; vive mais que esta montagem, para o mesmo erro não
 *   ser avisado de novo a cada mudança de configuração
 * @param serializador - a fila das escritas na configuração; vive mais que esta montagem, para duas exclusões
 *   seguidas não se intercalarem, ainda que uma recarga aconteça entre elas
 * @returns o descartável que desmonta tudo, na ordem inversa da montagem
 */
export function montarAtualizacao(
	log: LogCriado,
	filtro: FiltroDeAvisoRepetido,
	serializador: SerializadorDeOperacoes,
): Descartavel {
	const carregada = carregarConfiguracaoDaExtensao(log, filtro);
	const catalogos = new Map<string, CatalogoDeTraducao>();
	const decoracao = criarDecoracaoDaExtensao(log, catalogos);
	const atraso = criarAtrasoDaExtensao(carregada, decoracao, log);
	const observadores = observarEditorDaExtensao(atraso, decoracao, log);
	const comandos = registrarComandosDaExtensao(carregada, decoracao, log, serializador);

	atraso.estrategia.aoMudarDiagnosticos(listarDocumentosVisiveis(log.registradorDeAviso));

	return juntarDescartaveis([decoracao.descartavel, atraso.descartavel, observadores, comandos]);
}
