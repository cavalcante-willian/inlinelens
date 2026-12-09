import { describe, expect, it, vi } from 'vitest';

import { lerFontesGravadasPeloUsuario } from '@/adaptadores/vscode/configuracao/lerFontesGravadasPeloUsuario';

/**
 * Monta uma configuração falsa, só com o `inspect` que a função usa, que devolve o que o cenário disser.
 *
 * @param inspecao - o que `inspect` devolve
 * @returns a configuração falsa e o dublê de `inspect`, para conferir o que foi pedido
 */
function preparar(inspecao: unknown): {
	readonly configuracao: Parameters<typeof lerFontesGravadasPeloUsuario>[0];
	readonly inspect: ReturnType<typeof vi.fn>;
} {
	const inspect = vi.fn().mockReturnValue(inspecao);

	return { configuracao: { inspect }, inspect };
}

/**
 * Verifica `lerFontesGravadasPeloUsuario`: lê só o `globalValue` de `exclusao.fontes`, sem a mescla dos escopos, do
 * jeito que o usuário deixou, e `undefined` quando não há nada.
 */
describe('lerFontesGravadasPeloUsuario', () => {
	/** Pede ao editor a opção `exclusao.fontes`, e devolve o valor do escopo do usuário. */
	it('devolve o globalValue da opção exclusao.fontes', () => {
		const { configuracao, inspect } = preparar({ globalValue: ['eslint'] });

		expect(lerFontesGravadasPeloUsuario(configuracao)).toStrictEqual(['eslint']);
		expect(inspect).toHaveBeenCalledExactlyOnceWith('exclusao.fontes');
	});

	/** Ignora os outros escopos: o valor do espaço de trabalho e o resolvido não entram. */
	it('ignora o valor do espaço de trabalho e o resolvido', () => {
		const { configuracao } = preparar({
			globalValue: ['do-usuario'],
			workspaceValue: ['do-espaco'],
			workspaceFolderValue: ['da-pasta'],
		});

		expect(lerFontesGravadasPeloUsuario(configuracao)).toStrictEqual(['do-usuario']);
	});

	/** Devolve o valor como o usuário o deixou, mesmo que não seja uma lista: a decisão sobre ele é de outra peça. */
	it('devolve o valor como o usuário o deixou, mesmo que não seja uma lista', () => {
		const { configuracao } = preparar({ globalValue: 'um texto' });

		expect(lerFontesGravadasPeloUsuario(configuracao)).toBe('um texto');
	});

	/** Sem valor no escopo do usuário, a leitura é `undefined`. */
	it('devolve undefined quando o usuário não gravou nada', () => {
		const { configuracao } = preparar({ defaultValue: [] });

		expect(lerFontesGravadasPeloUsuario(configuracao)).toBeUndefined();
	});

	/** Se o editor não conhece a opção, `inspect` devolve `undefined`, e a leitura também. */
	it('devolve undefined quando o editor não conhece a opção', () => {
		const { configuracao } = preparar(undefined);

		expect(lerFontesGravadasPeloUsuario(configuracao)).toBeUndefined();
	});
});
