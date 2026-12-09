import { describe, expect, it } from 'vitest';

import type { GrupoPorLinha } from '@/dominio/diagnostico/GrupoPorLinha';
import { FOLGA_DA_AREA_VISIVEL } from '@/dominio/visibilidade/FOLGA_DA_AREA_VISIVEL';
import { selecionarGruposComMensagem } from '@/dominio/visibilidade/selecionarGruposComMensagem';

import { construirDiagnostico } from '@teste/fixtures/diagnostico/construirDiagnostico';
import { linhaDe } from '@teste/fixtures/valor/linhaDe';

/**
 * Monta um grupo com um diagnóstico na linha informada.
 *
 * @param numero - o número da linha, de base zero
 * @returns o grupo daquela linha
 */
function grupoNaLinha(numero: number): GrupoPorLinha {
	const linha = linhaDe(numero);
	return { linha, diagnosticos: [construirDiagnostico({ linhaInicial: linha, linhaFinal: linha })] };
}

/** A tela dos casos mostra da linha 1000 à 1020. */
const AREA = { primeiraLinha: linhaDe(1000), ultimaLinha: linhaDe(1020) };

/**
 * Verifica `selecionarGruposComMensagem`: o teto só se aplica quando é ultrapassado, e então só a área visível, com a
 * folga, recebe mensagem.
 */
describe('selecionarGruposComMensagem', () => {
	/** Dentro do teto, todas as linhas recebem mensagem, estejam ou não na tela, e a lista volta intacta. */
	it('devolve todos os grupos quando eles cabem no teto', () => {
		const grupos = [grupoNaLinha(1), grupoNaLinha(500), grupoNaLinha(3000)];

		expect(selecionarGruposComMensagem(grupos, 3, AREA)).toEqual(grupos);
	});

	/** O teto é inclusivo: exatamente o número de linhas do teto ainda cabe, e só o que passa dele aciona a seleção. */
	it('trata como dentro do teto o número de grupos igual a ele', () => {
		const grupos = [grupoNaLinha(1), grupoNaLinha(2)];

		expect(selecionarGruposComMensagem(grupos, 2, AREA)).toEqual(grupos);
	});

	/** O zero não é um teto: quer dizer sem limite, mesmo com muitos grupos fora da tela. */
	it('devolve todos os grupos quando o teto é zero, que é sem limite', () => {
		const grupos = [grupoNaLinha(1), grupoNaLinha(500), grupoNaLinha(3000)];

		expect(selecionarGruposComMensagem(grupos, 0, AREA)).toEqual(grupos);
	});

	/** Acima do teto, só as linhas da tela recebem mensagem, e as outras mantêm o realce sem texto. */
	it('devolve só os grupos da área visível quando o teto é ultrapassado', () => {
		const naTela = [grupoNaLinha(1000), grupoNaLinha(1010), grupoNaLinha(1020)];
		const foraDaTela = [grupoNaLinha(5), grupoNaLinha(4000)];

		expect(selecionarGruposComMensagem([...foraDaTela, ...naTela], 2, AREA)).toEqual(naTela);
	});

	/** A folga entra na seleção: uma linha logo fora da tela, dentro da folga, também recebe mensagem. */
	it('inclui os grupos dentro da folga ao redor da área visível', () => {
		const naFolga = [grupoNaLinha(1000 - FOLGA_DA_AREA_VISIVEL), grupoNaLinha(1020 + FOLGA_DA_AREA_VISIVEL)];
		const alemDaFolga = [
			grupoNaLinha(1000 - FOLGA_DA_AREA_VISIVEL - 1),
			grupoNaLinha(1020 + FOLGA_DA_AREA_VISIVEL + 1),
		];

		expect(selecionarGruposComMensagem([...alemDaFolga, ...naFolga], 1, AREA)).toEqual(naFolga);
	});

	/** Os grupos escolhidos saem na ordem em que chegaram: quem desenha depende dela. */
	it('mantém a ordem dos grupos escolhidos', () => {
		const grupos = [grupoNaLinha(1005), grupoNaLinha(1001), grupoNaLinha(1019)];

		expect(selecionarGruposComMensagem(grupos, 1, AREA)).toEqual(grupos);
	});

	/** Sem nenhuma linha com problema não há o que escolher, com ou sem teto. */
	it('devolve uma lista vazia quando não há grupos', () => {
		expect(selecionarGruposComMensagem([], 1, AREA)).toEqual([]);
	});
});
