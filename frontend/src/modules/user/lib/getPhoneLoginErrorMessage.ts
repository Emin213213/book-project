import { HttpStatusCode, isAxiosError } from 'axios';

import {getApiErrorCode} from '@/shared/api/getApiErrorCode';
import {ErrorCode} from '../model/user.types';

const DEFAULT_MESSAGE = 'Проверьте данные и попробуйте ещё раз';
const TOO_MANY_REQUESTS_MESSAGE = 'Слишком много попыток. Попробуйте позже';

const MESSAGES: ReadonlyMap<string, string> = new Map([
  [ErrorCode.INVALID_PHONE_NUMBER, 'Некорректный номер телефона'],
  [ErrorCode.INVALID_PHONE_CODE, 'Неверный код'],
  [ErrorCode.PHONE_CODE_EXPIRED, 'Код истёк, запросите новый'],
  [ErrorCode.USER_NOT_FOUND, 'Аккаунт с таким номером не найден'],
]);


export function getPhoneLoginErrorMessage(error: unknown): string {
  if (isAxiosError(error) && error.response?.status === HttpStatusCode.TooManyRequests) {
    return TOO_MANY_REQUESTS_MESSAGE;
  }

  const errorCode = getApiErrorCode(error);

  return (errorCode && MESSAGES.get(errorCode)) || DEFAULT_MESSAGE;
}
