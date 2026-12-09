import type { Diagnostico } from '@/dominio/diagnostico/Diagnostico';
import { listarErroDoResultado } from '@/dominio/resultado/listarErroDoResultado';

import type { DependenciasDeExcluirProblema } from './DependenciasDeExcluirProblema';
import { adicionarExclusaoDoProblema } from './adicionarExclusaoDoProblema';
import { descreverErroDeExclusao } from './descreverErroDeExclusao';

/**
 * O caso de uso de excluir um problema: grava a regra de exclusão e, se não conseguir, dá conta da falha.
 *
 * Foi o usuário quem pediu, então uma falha vira uma mensagem de erro visível dizendo que a exclusão não foi feita,
 * além do registro no log, que leva só a variante do erro. Quando dá certo, não há nada a mostrar: a gravação muda a
 * configuração, e a recarga que se segue faz o problema sumir.
 *
 * @param dependencias - a gravação da regra e as portas de log e de notificação de erro
 * @param diagnostico - o problema que o usuário quer esconder
 */
export async function excluirProblema(
	dependencias: DependenciasDeExcluirProblema,
	diagnostico: Diagnostico,
): Promise<void> {
	const { registradorDeErro, notificadorDeErro } = dependencias;
	const resultado = await adicionarExclusaoDoProblema(dependencias, diagnostico);

	listarErroDoResultado(resultado).forEach(erro => {
		registradorDeErro.erro('Falha ao excluir o problema', undefined, { tipo: erro.tipo });
		notificadorDeErro.informarErro(descreverErroDeExclusao(erro));
	});
}
