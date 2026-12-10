import type { CatalogoDeTraducaoIndisponivel } from '@/dominio/erro/CatalogoDeTraducaoIndisponivel';
import type { Resultado } from '@/dominio/resultado/Resultado';
import { listarErroDoResultado } from '@/dominio/resultado/listarErroDoResultado';
import { listarValorDoResultado } from '@/dominio/resultado/listarValorDoResultado';
import type { CatalogoDeTraducao } from '@/dominio/traducao/CatalogoDeTraducao';

import type { RegistradoresDoCatalogo } from './RegistradoresDoCatalogo';

/**
 * Registra no log o que aconteceu com o carregamento de um catálogo: um aviso com o motivo quando ficou indisponível,
 * ou uma informação com a contagem de modelos quando foi carregado.
 *
 * O registro leva só a fonte, o idioma e o motivo ou a contagem, nunca texto do arquivo.
 *
 * @param registradores - onde registrar a informação e o aviso
 * @param fonte - o nome da fonte de diagnósticos, como `ts`
 * @param idioma - o idioma pedido
 * @param resultado - o que a porta devolveu
 */
export function registrarCarregamentoDoCatalogo(
	registradores: RegistradoresDoCatalogo,
	fonte: string,
	idioma: string,
	resultado: Resultado<CatalogoDeTraducao, CatalogoDeTraducaoIndisponivel>,
): void {
	listarErroDoResultado(resultado).forEach(erro => {
		registradores.registradorDeAviso.aviso('Catálogo de tradução indisponível', {
			fonte,
			idioma,
			motivo: erro.motivo,
		});
	});
	listarValorDoResultado(resultado).forEach(catalogo => {
		registradores.registradorDeInfo.info('Catálogo de tradução carregado', {
			fonte,
			idioma,
			modelos: catalogo.size,
		});
	});
}
