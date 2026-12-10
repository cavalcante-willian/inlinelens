import { describe, expect, it } from 'vitest';

import type { CatalogosDeTraducao } from '@/dominio/traducao/CatalogosDeTraducao';
import { traduzirDiagnostico } from '@/dominio/traducao/traduzirDiagnostico';

import { construirDiagnostico } from '@teste/fixtures/diagnostico/construirDiagnostico';
import { construirCatalogo } from '@teste/fixtures/traducao/construirCatalogo';

/** Os catálogos dos casos: só a fonte `ts` tem tradução. */
const CATALOGOS: CatalogosDeTraducao = new Map([
	['ts', construirCatalogo([['1005', "'{0}' expected.", "'{0}' esperado."]])],
]);

/** Verifica `traduzirDiagnostico`: traduz só a mensagem, só quando a fonte tem catálogo, e nunca mexe no resto. */
describe('traduzirDiagnostico', () => {
	/** A mensagem de um diagnóstico da fonte com catálogo é traduzida, e todo o resto fica como está. */
	it('traduz a mensagem e mantém os demais campos do diagnóstico da fonte com catálogo', () => {
		const original = construirDiagnostico({
			fonte: 'ts',
			codigo: '1005',
			mensagem: "'}' expected.",
			severidade: 'aviso',
		});

		expect(traduzirDiagnostico(CATALOGOS, original)).toStrictEqual({ ...original, mensagem: "'}' esperado." });
	});

	/** O diagnóstico recebido não é alterado: a tradução devolve um objeto novo. */
	it('não altera o diagnóstico recebido', () => {
		const original = construirDiagnostico({ fonte: 'ts', codigo: '1005', mensagem: "'}' expected." });

		traduzirDiagnostico(CATALOGOS, original);

		expect(original.mensagem).toBe("'}' expected.");
	});

	/** Uma fonte sem catálogo, como o ESLint, volta o mesmo objeto: a mensagem aparece como a fonte a publicou. */
	it('devolve o mesmo diagnóstico quando a fonte não tem catálogo', () => {
		const original = construirDiagnostico({ fonte: 'eslint', codigo: '1005', mensagem: "'}' expected." });

		expect(traduzirDiagnostico(CATALOGOS, original)).toBe(original);
	});

	/** Um diagnóstico sem fonte não tem de onde achar o catálogo, e volta o mesmo objeto. */
	it('devolve o mesmo diagnóstico quando ele não tem fonte', () => {
		const original = construirDiagnostico({ mensagem: "'}' expected." });

		expect(traduzirDiagnostico(CATALOGOS, original)).toBe(original);
	});

	/** Sem nenhum catálogo, como quando o idioma é `original`, nada é traduzido. */
	it('devolve o mesmo diagnóstico quando não há catálogo nenhum', () => {
		const original = construirDiagnostico({ fonte: 'ts', codigo: '1005', mensagem: "'}' expected." });

		expect(traduzirDiagnostico(new Map(), original)).toBe(original);
	});

	/** Uma mensagem que o catálogo não reconhece fica como veio, mesmo numa fonte com catálogo. */
	it('mantém a mensagem que nenhum modelo traduz', () => {
		const original = construirDiagnostico({ fonte: 'ts', codigo: '1005', mensagem: 'Uma mensagem desconhecida.' });

		expect(traduzirDiagnostico(CATALOGOS, original).mensagem).toBe('Uma mensagem desconhecida.');
	});
});
