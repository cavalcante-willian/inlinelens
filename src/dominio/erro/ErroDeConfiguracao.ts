import type { ConfiguracaoMalFormada } from './ConfiguracaoMalFormada';
import type { ExclusaoSemFonte } from './ExclusaoSemFonte';
import type { ExpressaoRegularInvalida } from './ExpressaoRegularInvalida';
import type { IdiomaInvalido } from './IdiomaInvalido';
import type { LinhaInvalida } from './LinhaInvalida';
import type { MargemInvalida } from './MargemInvalida';
import type { OpcaoInvalida } from './OpcaoInvalida';

/**
 * Erros possíveis ao interpretar a configuração do usuário. Cada variante pede uma reação diferente (ver o TSDoc de
 * cada uma), e a união permite ao compilador cobrar o tratamento de todas onde o erro é consumido.
 */
export type ErroDeConfiguracao =
	| ConfiguracaoMalFormada
	| ExclusaoSemFonte
	| ExpressaoRegularInvalida
	| IdiomaInvalido
	| LinhaInvalida
	| MargemInvalida
	| OpcaoInvalida;
