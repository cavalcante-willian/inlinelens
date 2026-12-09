import type { RegistradorDeAviso } from '@/aplicacao/portas/log/RegistradorDeAviso';
import type { Diagnostico } from '@/dominio/diagnostico/Diagnostico';
import { listarErroDoResultado } from '@/dominio/resultado/listarErroDoResultado';

import type { DiagnosticoDoEditor } from './DiagnosticoDoEditor';
import { converterDiagnostico } from './converterDiagnostico';

/**
 * Converte os diagnósticos de um documento, descartando os que não têm linha válida.
 *
 * O diagnóstico recusado não derruba os outros: cada um é descartado e registrado em nível de aviso, só com a variante
 * do erro. O log nunca recebe a mensagem do diagnóstico nem o valor recebido, porque o texto de um problema é
 * conteúdo do usuário. A ordem dos que ficam é a de entrada.
 *
 * @param registrador - a porta de log do nível de aviso
 * @param diagnosticos - os diagnósticos do documento, como o editor os entregou
 * @returns os diagnósticos do domínio, sem os descartados
 */
export function listarDiagnosticosConvertidos(
	registrador: RegistradorDeAviso,
	diagnosticos: readonly DiagnosticoDoEditor[],
): readonly Diagnostico[] {
	const resultados = diagnosticos.map(converterDiagnostico);
	resultados.flatMap(listarErroDoResultado).forEach(erro => {
		registrador.aviso('Diagnóstico descartado', { tipo: erro.tipo });
	});

	return resultados.flatMap(resultado => (resultado.tipo === 'sucesso' ? [resultado.valor] : []));
}
