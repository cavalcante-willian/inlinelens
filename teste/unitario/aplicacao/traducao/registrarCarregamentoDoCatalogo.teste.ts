import { describe, expect, it, vi } from 'vitest';

import type { RegistradorDeAviso } from '@/aplicacao/portas/log/RegistradorDeAviso';
import type { RegistradorDeInfo } from '@/aplicacao/portas/log/RegistradorDeInfo';
import { registrarCarregamentoDoCatalogo } from '@/aplicacao/traducao/registrarCarregamentoDoCatalogo';

import { construirCatalogo } from '@teste/fixtures/traducao/construirCatalogo';

/** Verifica `registrarCarregamentoDoCatalogo`: informação com a contagem se carregou, aviso com o motivo se não. */
describe('registrarCarregamentoDoCatalogo', () => {
	/** Um catálogo carregado vira uma informação com a fonte, o idioma e a contagem, e nenhum aviso. */
	it('registra a contagem de modelos quando o catálogo foi carregado', () => {
		const info = vi.fn<RegistradorDeInfo['info']>();
		const aviso = vi.fn<RegistradorDeAviso['aviso']>();
		const catalogo = construirCatalogo([['1005', "'{0}' expected.", "'{0}' esperado."]]);

		registrarCarregamentoDoCatalogo({ registradorDeInfo: { info }, registradorDeAviso: { aviso } }, 'ts', 'pt-br', {
			tipo: 'sucesso',
			valor: catalogo,
		});

		expect(info).toHaveBeenCalledExactlyOnceWith('Catálogo de tradução carregado', {
			fonte: 'ts',
			idioma: 'pt-br',
			modelos: 1,
		});
		expect(aviso).not.toHaveBeenCalled();
	});

	/** Um catálogo indisponível vira um aviso com a fonte, o idioma e o motivo, e nenhuma informação. */
	it('registra o motivo quando o catálogo está indisponível', () => {
		const info = vi.fn<RegistradorDeInfo['info']>();
		const aviso = vi.fn<RegistradorDeAviso['aviso']>();

		registrarCarregamentoDoCatalogo({ registradorDeInfo: { info }, registradorDeAviso: { aviso } }, 'ts', 'pt-br', {
			tipo: 'falha',
			erro: { tipo: 'catalogoDeTraducaoIndisponivel', motivo: 'invalido' },
		});

		expect(aviso).toHaveBeenCalledExactlyOnceWith('Catálogo de tradução indisponível', {
			fonte: 'ts',
			idioma: 'pt-br',
			motivo: 'invalido',
		});
		expect(info).not.toHaveBeenCalled();
	});
});
