import type { ConfiguracaoDeMensagem } from '@/dominio/configuracao/mensagem/ConfiguracaoDeMensagem';
import type { GrupoPorLinha } from '@/dominio/diagnostico/GrupoPorLinha';
import { acharDiagnosticoMaisGrave } from '@/dominio/diagnostico/acharDiagnosticoMaisGrave';
import { montarMensagemInline } from '@/dominio/mensagem/montarMensagemInline';
import { truncarMensagem } from '@/dominio/mensagem/truncarMensagem';
import type { CatalogosDeTraducao } from '@/dominio/traducao/CatalogosDeTraducao';
import { traduzirDiagnostico } from '@/dominio/traducao/traduzirDiagnostico';

/**
 * Monta o texto que aparece ao fim de uma linha com problema.
 *
 * O texto é o do diagnóstico mais grave da linha, com a mensagem traduzida quando a fonte dele tem catálogo,
 * preenchido no modelo configurado (que também conta quantos diagnósticos a linha tem) e cortado no máximo de
 * caracteres, com reticências. Um diagnóstico sem mensagem não tem texto. A tradução vem antes do modelo e do corte: o
 * modelo e o máximo valem para o texto que o usuário lê.
 *
 * @param grupo - os diagnósticos da linha, já ordenados por gravidade
 * @param configuracao - o modelo e o máximo de caracteres da mensagem
 * @param catalogos - os catálogos de tradução em uso, por fonte
 * @returns o texto da linha, ou `undefined` quando o diagnóstico mais grave não tem mensagem
 */
export function montarTextoDaLinha(
	grupo: GrupoPorLinha,
	configuracao: ConfiguracaoDeMensagem,
	catalogos: CatalogosDeTraducao,
): string | undefined {
	const texto = montarMensagemInline(
		configuracao.modelo,
		traduzirDiagnostico(catalogos, acharDiagnosticoMaisGrave(grupo)),
		grupo.diagnosticos.length,
	);
	return texto === undefined ? undefined : truncarMensagem(texto, configuracao.maximoDeCaracteres);
}
