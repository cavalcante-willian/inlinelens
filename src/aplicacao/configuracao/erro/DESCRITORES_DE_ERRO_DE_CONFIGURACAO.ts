import type { ErroDeConfiguracao } from '@/dominio/erro/ErroDeConfiguracao';

import { descreverConfiguracaoMalFormada } from './descreverConfiguracaoMalFormada';
import { descreverExclusaoSemFonte } from './descreverExclusaoSemFonte';
import { descreverExpressaoRegularInvalida } from './descreverExpressaoRegularInvalida';
import { descreverIdiomaInvalido } from './descreverIdiomaInvalido';
import { descreverLinhaInvalida } from './descreverLinhaInvalida';
import { descreverMargemInvalida } from './descreverMargemInvalida';
import { descreverOpcaoInvalida } from './descreverOpcaoInvalida';

/**
 * Qual função descreve cada variante de `ErroDeConfiguracao`.
 *
 * É só o mapa de variante para função, sem texto: cada mensagem mora no arquivo da própria função. O tipo obriga a ter
 * uma entrada para cada variante, então acrescentar uma variante a `ErroDeConfiguracao` sem descrição quebra a
 * compilação.
 */
export const DESCRITORES_DE_ERRO_DE_CONFIGURACAO: {
	readonly [T in ErroDeConfiguracao['tipo']]: (erro: Extract<ErroDeConfiguracao, { tipo: T }>) => string;
} = {
	configuracaoMalFormada: descreverConfiguracaoMalFormada,
	exclusaoSemFonte: descreverExclusaoSemFonte,
	expressaoRegularInvalida: descreverExpressaoRegularInvalida,
	idiomaInvalido: descreverIdiomaInvalido,
	linhaInvalida: descreverLinhaInvalida,
	margemInvalida: descreverMargemInvalida,
	opcaoInvalida: descreverOpcaoInvalida,
};
