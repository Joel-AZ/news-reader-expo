import { ApiError, type ApiErrorCode } from '@/api/client';
import type { DictKey } from '@/stores/locale';

const ERROR_KEYS: Record<ApiErrorCode, DictKey> = {
  network: 'common.errorNetwork',
  timeout: 'common.errorTimeout',
  notFound: 'common.errorNotFound',
  server: 'common.errorServer',
  unknown: 'common.errorUnknown',
};

export const errorKey = (error: unknown): DictKey => {
  if (error instanceof ApiError) return ERROR_KEYS[error.code];
  return ERROR_KEYS.unknown;
};
