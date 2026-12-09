import { describe, expect, it, vi } from 'vitest';

import { FiltroDeAvisoRepetido } from '@/aplicacao/configuracao/FiltroDeAvisoRepetido';
import { carregarConfiguracao } from '@/aplicacao/configuracao/carregarConfiguracao';
import type { RegistradorDeAviso } from '@/aplicacao/portas/log/RegistradorDeAviso';
import type { RegistradorDeInfo } from '@/aplicacao/portas/log/RegistradorDeInfo';
import type { NotificadorDeAviso } from '@/aplicacao/portas/notificacao/NotificadorDeAviso';
import { CONFIGURACAO_PADRAO } from '@/dominio/configuracao/CONFIGURACAO_PADRAO';

/**
 * Prepara o caso de uso lendo a configuração crua informada, com as portas de log e de notificação espiãs.
 *
 * @param bruta - o que a porta de leitura devolve, como o editor o entregaria
 * @returns a função que carrega a configuração e as espiãs das portas
 */
function prepararCarga(bruta: unknown): {
	readonly carregar: () => ReturnType<typeof carregarConfiguracao>;
	readonly info: ReturnType<typeof vi.fn<RegistradorDeInfo['info']>>;
	readonly aviso: ReturnType<typeof vi.fn<RegistradorDeAviso['aviso']>>;
	readonly avisar: ReturnType<typeof vi.fn<NotificadorDeAviso['avisar']>>;
} {
	const info = vi.fn<RegistradorDeInfo['info']>();
	const aviso = vi.fn<RegistradorDeAviso['aviso']>();
	const avisar = vi.fn<NotificadorDeAviso['avisar']>();
	const dependencias = {
		leitor: { ler: () => bruta },
		registradorDeInfo: { info },
		registradorDeAviso: { aviso },
		notificador: { avisar },
		filtro: new FiltroDeAvisoRepetido(),
	};
	return { carregar: () => carregarConfiguracao(dependencias), info, aviso, avisar };
}

/**
 * Verifica `carregarConfiguracao`: lê pela porta, valida, monta as regras de exclusão e dá conta dos erros no log e
 * para o usuário, sem nunca falhar.
 */
describe('carregarConfiguracao', () => {
	/** Sem nenhuma opção definida, vale o padrão inteiro, sem regra de exclusão, sem aviso ao usuário e sem log. */
	it('devolve a configuração padrão, sem erros, quando nada foi definido', () => {
		const { carregar, aviso, avisar } = prepararCarga({});

		const carregada = carregar();

		expect(carregada).toEqual({ configuracao: CONFIGURACAO_PADRAO, regrasDeExclusao: [] });
		expect(aviso).not.toHaveBeenCalled();
		expect(avisar).not.toHaveBeenCalled();
	});

	/** A recarga é um fato normal que vale registrar em `info`, com as contagens e nenhum texto do usuário. */
	it('registra em info a carga, com a contagem de erros e de regras', () => {
		const { carregar, info } = prepararCarga({ exclusao: { fontes: ['eslint', 'ts(2322)'] } });

		carregar();

		expect(info).toHaveBeenCalledWith('Configuração carregada', { opcoesIgnoradas: 0, regrasDeExclusao: 2 });
	});

	/** As regras saem montadas da configuração, prontas para decidir o que se esconde. */
	it('monta as regras de exclusão a partir das listas da configuração', () => {
		const { carregar } = prepararCarga({
			exclusao: { fontes: ['eslint'], mensagens: ['sem uso'], expressoes: ['^TS\\d+'] },
		});

		expect(carregar().regrasDeExclusao).toHaveLength(3);
	});

	/** Uma opção inválida é ignorada: o padrão entra nela, as outras seguem, o log registra e o usuário é avisado. */
	it('ignora a opção inválida, registra no log e avisa o usuário', () => {
		const { carregar, aviso, avisar } = prepararCarga({
			atraso: { atrasoEmMs: -5 },
			mensagem: { margem: '8px' },
		});

		const carregada = carregar();

		expect(carregada.configuracao.atraso).toEqual(CONFIGURACAO_PADRAO.atraso);
		expect(carregada.configuracao.mensagem.margem).toBe('8px');
		expect(aviso).toHaveBeenCalledWith('Valor de configuração ignorado', {
			tipo: 'opcaoInvalida',
			opcao: 'atraso.atrasoEmMs',
		});
		expect(avisar).toHaveBeenCalledWith(
			'A opção "atraso.atrasoEmMs" tem um valor inválido; o valor padrão foi usado.',
		);
	});

	/** Uma exclusão inválida some das regras, mas as outras seguem valendo, e o erro dela chega ao log e ao aviso. */
	it('ignora só a exclusão inválida e conta o erro dela', () => {
		const { carregar, info, aviso, avisar } = prepararCarga({
			exclusao: { fontes: ['eslint'], expressoes: ['['] },
		});

		const carregada = carregar();

		expect(carregada.regrasDeExclusao).toHaveLength(1);
		expect(aviso).toHaveBeenCalledWith('Valor de configuração ignorado', { tipo: 'expressaoRegularInvalida' });
		expect(avisar).toHaveBeenCalledWith('A expressão regular "[" é inválida e foi ignorada.');
		expect(info).toHaveBeenCalledWith('Configuração carregada', { opcoesIgnoradas: 1, regrasDeExclusao: 1 });
	});

	/** Uma configuração que nem é um objeto não derruba a extensão: vale o padrão completo, com o erro avisado. */
	it('usa o padrão completo quando a configuração não é um objeto', () => {
		const { carregar, avisar } = prepararCarga('texto');

		const carregada = carregar();

		expect(carregada.configuracao).toEqual(CONFIGURACAO_PADRAO);
		expect(avisar).toHaveBeenCalledTimes(1);
	});

	/** O log registra o erro a cada carga, mas o usuário só vê o aviso uma vez enquanto o conjunto não muda. */
	it('registra o erro em toda carga, mas avisa o usuário só uma vez se nada mudou', () => {
		const { carregar, aviso, avisar } = prepararCarga({ atraso: { atrasoEmMs: -5 } });

		carregar();
		carregar();

		expect(aviso).toHaveBeenCalledTimes(2);
		expect(avisar).toHaveBeenCalledTimes(1);
	});
});
