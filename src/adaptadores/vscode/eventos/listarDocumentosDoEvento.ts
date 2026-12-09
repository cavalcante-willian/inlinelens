import type { Uri } from 'vscode';

import { normalizarDocumento } from '@/adaptadores/vscode/diagnosticos/normalizarDocumento';
import type { RegistradorDeAviso } from '@/aplicacao/portas/log/RegistradorDeAviso';
import { listarErroDoResultado } from '@/dominio/resultado/listarErroDoResultado';
import type { Documento } from '@/dominio/valor/Documento';

/**
 * Converte os endereços de um evento de diagnósticos nos `Documento` do domínio, descartando os que não têm identidade.
 *
 * O descarte é registrado em nível de aviso, só com a variante do erro: o endereço é um caminho do usuário, e não vai
 * ao log. Os que ficam mantêm a ordem do evento.
 *
 * @param registrador - a porta de log do nível de aviso
 * @param enderecos - os endereços dos documentos cujos diagnósticos mudaram; só o `toString` de cada um é usado
 * @returns os documentos, sem os descartados
 */
export function listarDocumentosDoEvento(
	registrador: RegistradorDeAviso,
	enderecos: readonly Pick<Uri, 'toString'>[],
): readonly Documento[] {
	const resultados = enderecos.map(normalizarDocumento);
	resultados.flatMap(listarErroDoResultado).forEach(erro => {
		registrador.aviso('Documento descartado', { tipo: erro.tipo });
	});

	return resultados.flatMap(resultado => (resultado.tipo === 'sucesso' ? [resultado.valor] : []));
}
