import { describe, expect, it, vi } from 'vitest';

import { registrarErrosDeConfiguracao } from '@/aplicacao/configuracao/registrarErrosDeConfiguracao';
import type { RegistradorDeAviso } from '@/aplicacao/portas/log/RegistradorDeAviso';

/**
 * Verifica `registrarErrosDeConfiguracao`: um registro de aviso por erro, com o contexto seguro, e nenhum quando a
 * configuração estava correta.
 */
describe('registrarErrosDeConfiguracao', () => {
	/** Sem erro não há o que registrar: carga correta não suja o log com avisos. */
	it('não registra nada quando não há erros', () => {
		const aviso = vi.fn<RegistradorDeAviso['aviso']>();

		registrarErrosDeConfiguracao({ aviso }, []);

		expect(aviso).not.toHaveBeenCalled();
	});

	/** Uma linha por erro, na ordem recebida, cada uma com o contexto do próprio erro. */
	it('registra um aviso por erro, com o contexto de cada um', () => {
		const aviso = vi.fn<RegistradorDeAviso['aviso']>();

		registrarErrosDeConfiguracao({ aviso }, [
			{ tipo: 'opcaoInvalida', opcao: 'atraso.atrasoEmMs', recebido: -5 },
			{ tipo: 'expressaoRegularInvalida', origem: '[' },
		]);

		expect(aviso.mock.calls).toEqual([
			['Valor de configuração ignorado', { tipo: 'opcaoInvalida', opcao: 'atraso.atrasoEmMs' }],
			['Valor de configuração ignorado', { tipo: 'expressaoRegularInvalida' }],
		]);
	});
});
