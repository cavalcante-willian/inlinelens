import type { Documento } from '@/dominio/valor/Documento';

/**
 * Quais documentos já atingiram o limite de mensagens na última atualização.
 *
 * É só dado: quem decide se o aviso passa é `filtrarAvisoDeLimite`, e quem libera um documento é
 * `esquecerLimiteDoDocumento`. A composição cria uma memória por quem atualiza e a entrega às duas, e é a dona dela. Um
 * documento ausente conta como abaixo do limite.
 */
export type MemoriaDoLimiteDeMensagens = Map<Documento, boolean>;
