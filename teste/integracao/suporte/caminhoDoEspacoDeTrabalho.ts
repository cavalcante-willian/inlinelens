import { garantirPresente } from '@/dominio/invariante/garantirPresente';

/**
 * Devolve a pasta com os arquivos de exemplo dos testes, que o executor entrega ao editor pelo ambiente.
 *
 * @returns o caminho da pasta `espaco_de_trabalho`
 * @throws `Error` de invariante violada, se o executor não definiu `ESPACO_DE_TRABALHO`: é um defeito do executor
 */
export function caminhoDoEspacoDeTrabalho(): string {
	return garantirPresente(process.env['ESPACO_DE_TRABALHO'], 'o executor define ESPACO_DE_TRABALHO');
}
