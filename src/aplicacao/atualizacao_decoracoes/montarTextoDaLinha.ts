import type { ConfiguracaoDeMensagem } from '@/dominio/configuracao/mensagem/ConfiguracaoDeMensagem';
import type { GrupoPorLinha } from '@/dominio/diagnostico/GrupoPorLinha';
import { acharDiagnosticoMaisGrave } from '@/dominio/diagnostico/acharDiagnosticoMaisGrave';
import { montarMensagemInline } from '@/dominio/mensagem/montarMensagemInline';
import { truncarMensagem } from '@/dominio/mensagem/truncarMensagem';

/**
 * Monta o texto que aparece ao fim de uma linha com problema.
 *
 * O texto é o do diagnóstico mais grave da linha, preenchido no modelo configurado (que também conta quantos
 * diagnósticos a linha tem) e cortado no máximo de caracteres, com reticências. Um diagnóstico sem mensagem não tem
 * texto.
 *
 * @param grupo - os diagnósticos da linha, já ordenados por gravidade
 * @param configuracao - o modelo e o máximo de caracteres da mensagem
 * @returns o texto da linha, ou `undefined` quando o diagnóstico mais grave não tem mensagem
 */
export function montarTextoDaLinha(grupo: GrupoPorLinha, configuracao: ConfiguracaoDeMensagem): string | undefined {
	const texto = montarMensagemInline(
		configuracao.modelo,
		acharDiagnosticoMaisGrave(grupo),
		grupo.diagnosticos.length,
	);
	return texto === undefined ? undefined : truncarMensagem(texto, configuracao.maximoDeCaracteres);
}
