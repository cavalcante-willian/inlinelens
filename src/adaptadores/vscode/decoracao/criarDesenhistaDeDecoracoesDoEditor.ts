import type { DesenhistaCriado } from './DesenhistaCriado';
import { SEVERIDADES_DESENHADAS } from './SEVERIDADES_DESENHADAS';
import { aplicarDecoracoesNoEditor } from './aplicarDecoracoesNoEditor';
import { criarIntervaloDaLinha } from './criarIntervaloDaLinha';
import { criarTiposDeDecoracao } from './criarTiposDeDecoracao';
import { editoresDoDocumento } from './editoresDoDocumento';

/**
 * Cria o desenhista que mostra as decorações no editor, junto do que libera os tipos dele.
 *
 * É o dono dos quatro tipos de decoração, criados uma vez, aqui: o editor não os libera sozinho. Cada `desenhar`
 * substitui o conjunto inteiro do documento em todos os editores visíveis dele, e um documento sem editor visível não
 * recebe nada. O `descartavel` libera os quatro tipos. Não há como ler de volta o que foi desenhado, então a correção
 * de cada passo é provada nas peças que ele junta.
 *
 * @returns o desenhista e o descartável que libera os tipos, a guardar pelo dono
 */
export function criarDesenhistaDeDecoracoesDoEditor(): DesenhistaCriado {
	const tipos = criarTiposDeDecoracao();

	return {
		desenhista: {
			desenhar: (documento, decoracoes) => {
				editoresDoDocumento(documento).forEach(editor => {
					aplicarDecoracoesNoEditor(editor, tipos, decoracoes, criarIntervaloDaLinha);
				});
			},
		},
		descartavel: {
			dispose: () => {
				SEVERIDADES_DESENHADAS.forEach(severidade => {
					tipos[severidade].dispose();
				});
			},
		},
	};
}
