import type { ErrorGeneralResponse } from '@/shared/types/response';

import { FetchError } from './apiClient';

const GENERIC_MESSAGE = 'Something went wrong. Try again in a moment.';

const isErrorResponse = (data: unknown): data is ErrorGeneralResponse =>
  typeof data === 'object' && data !== null && 'message' in data && 'type' in data;

export const getErrorMessage = (error: unknown, fallback = GENERIC_MESSAGE) => {
  if (!(error instanceof FetchError) || !isErrorResponse(error.data)) {
    return fallback;
  }

  if (error.data.type === 'SERVER' || error.status >= 500) {
    return fallback;
  }

  return error.data.message || fallback;
};

export const getValidationMessages = (error: unknown): Record<string, string> => {
  if (!(error instanceof FetchError) || !isErrorResponse(error.data)) {
    return {};
  }

  const validations = error.data.validations ?? {};

  if (!Array.isArray(validations)) {
    return validations;
  }

  return Object.fromEntries(validations.map(({ path, message }) => [path, message]));
};

export const isNotFoundError = (error: unknown) => error instanceof FetchError && error.status === 404;

export const isConflictError = (error: unknown) => error instanceof FetchError && error.status === 409;
