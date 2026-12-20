import { HttpStatusCode, isAxiosError } from 'axios';

import { getApiErrorCode } from '@/shared/api/getApiErrorCode';
import { ErrorCode } from '../model/user.types';

const DEFAULT_MESSAGE = 'Не вдалося змінити номер. Спробуйте ще раз';
const TOO_MANY_REQUESTS_MESSAGE = 'Забагато спроб. Спробуйте пізніше';

const MESSAGES: ReadonlyMap<string, string> = new Map([
  [ErrorCode.INVALID_PHONE_NUMBER, 'Некоректний номер телефону'],
  [ErrorCode.INVALID_PHONE_CODE, 'Неправильний код'],
  [ErrorCode.PHONE_CODE_EXPIRED, 'Код більше не дійсний, запросіть новий'],
  [ErrorCode.USER_PHONE_ALREADY_EXISTS, 'Цей номер уже прив’язаний до іншого акаунта'],
]);

/** Текст ошибки для формы смены номера в профиле. */
export function getPhoneChangeErrorMessage(error: unknown): string {
  // У ответа throttler'а нет errorCode, поэтому различаем его по статусу.
  if (isAxiosError(error) && error.response?.status === HttpStatusCode.TooManyRequests) {
    return TOO_MANY_REQUESTS_MESSAGE;
  }

  const errorCode = getApiErrorCode(error);

  return (errorCode && MESSAGES.get(errorCode)) || DEFAULT_MESSAGE;
}
