import { AppError, AppErrorCategory } from '@/types';

/** Mensagens seguras ao usuário por categoria (sem detalhes técnicos). */
const USER_MESSAGE: Record<AppErrorCategory, string> = {
  storage: 'Não foi possível salvar/ler seus dados locais.',
  device: 'Não foi possível concluir a operação com o dispositivo.',
  validation: 'Alguns dados estão em um formato inválido.',
  unknown: 'Algo deu errado. Tente novamente.',
};

/**
 * Normaliza qualquer erro em um `AppError` com mensagem segura ao usuário e
 * detalhe técnico opcional para log. PURA e testável.
 */
export function toAppError(error: unknown, category: AppErrorCategory = 'unknown'): AppError {
  const technical = error instanceof Error ? error.message : typeof error === 'string' ? error : undefined;
  return { category, userMessage: USER_MESSAGE[category], technical };
}
