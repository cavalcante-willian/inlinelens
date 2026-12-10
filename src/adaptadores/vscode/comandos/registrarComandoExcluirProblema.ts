import { commands } from 'vscode';

import { protegerCallbackDoEditor } from '@/adaptadores/vscode/fronteira/protegerCallbackDoEditor';
import type { Descartavel } from '@/aplicacao/concorrencia/Descartavel';

import type { DependenciasDoComandoExcluirProblema } from './DependenciasDoComandoExcluirProblema';
import { ID_DO_COMANDO_EXCLUIR_PROBLEMA } from './ID_DO_COMANDO_EXCLUIR_PROBLEMA';

/**
 * Registra no editor o comando de excluir o problema da linha do cursor.
 *
 * Só liga o comando ao que executar: a decisão do que excluir e o que mostrar ao usuário são do caso de uso. O comando
 * ignora os argumentos com que o editor o chama. O que ele executa passa por {@link protegerCallbackDoEditor}: uma
 * falha inesperada vai ao log de erro, com a causa, e o comando continua registrado.
 *
 * @param dependencias - o que executar e a porta de log de erro
 * @returns o descartável que cancela o registro do comando
 */
export function registrarComandoExcluirProblema(dependencias: DependenciasDoComandoExcluirProblema): Descartavel {
	return commands.registerCommand(
		ID_DO_COMANDO_EXCLUIR_PROBLEMA,
		protegerCallbackDoEditor(
			() => dependencias.aoExecutar(),
			causa => {
				dependencias.registradorDeErro.erro('Falha ao executar o comando de excluir o problema', causa);
			},
		),
	);
}
