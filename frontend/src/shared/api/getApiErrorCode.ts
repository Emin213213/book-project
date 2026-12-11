import { isAxiosError } from 'axios';

/** Достаёт `errorCode` из ответа `DomainExceptionFilter`; интерцептор `apiClient` его не сохраняет. */
export function getApiErrorCode(error: unknown): string | undefined {
  if (!isAxiosError<unknown>(error)) {
    return undefined;
  }

  const body = error.response?.data;
  if (
    typeof body === 'object' &&
    body !== null &&
    'errorCode' in body &&
    typeof body.errorCode === 'string'
  ) {
    return body.errorCode;
  }

  return undefined;
}
