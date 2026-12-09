import type { Diagnostico } from '@/dominio/diagnostico/Diagnostico';
import type { LinhaInvalida } from '@/dominio/erro/LinhaInvalida';
import type { Resultado } from '@/dominio/resultado/Resultado';
import { lerLinha } from '@/dominio/valor/lerLinha';

import type { DiagnosticoDoEditor } from './DiagnosticoDoEditor';
import { converterCodigoDoDiagnostico } from './converterCodigoDoDiagnostico';
import { converterSeveridade } from './converterSeveridade';

/**
 * Converte um diagnóstico do editor no `Diagnostico` do domínio.
 *
 * A severidade e o código são normalizações, que sempre têm destino. As linhas são validação: `lerLinha` recusa o que
 * não é um inteiro maior ou igual a zero, e então o diagnóstico inteiro é recusado, em vez de seguir com uma posição
 * em que ninguém pode confiar. A fonte e o código só entram no resultado quando existem.
 *
 * @param diagnostico - o diagnóstico, como o editor o entregou
 * @returns o diagnóstico do domínio, ou {@link LinhaInvalida} quando a linha inicial ou a final não é válida
 */
export function converterDiagnostico(diagnostico: DiagnosticoDoEditor): Resultado<Diagnostico, LinhaInvalida> {
	const linhaInicial = lerLinha(diagnostico.range.start.line);
	const linhaFinal = lerLinha(diagnostico.range.end.line);
	if (linhaInicial.tipo === 'falha') return linhaInicial;
	if (linhaFinal.tipo === 'falha') return linhaFinal;
	const codigo = converterCodigoDoDiagnostico(diagnostico.code);

	return {
		tipo: 'sucesso',
		valor: {
			linhaInicial: linhaInicial.valor,
			linhaFinal: linhaFinal.valor,
			severidade: converterSeveridade(diagnostico.severity),
			mensagem: diagnostico.message,
			...(diagnostico.source === undefined ? {} : { fonte: diagnostico.source }),
			...(codigo === undefined ? {} : { codigo }),
		},
	};
}
