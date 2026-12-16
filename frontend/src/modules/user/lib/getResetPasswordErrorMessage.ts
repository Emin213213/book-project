import {getApiErrorCode} from '@/shared/api/getApiErrorCode';
import {ErrorCode} from '../model/user.types';

const DEFAULT_MESSAGE = 'Не удалось сменить пароль, попробуйте ещё раз';

const MESSAGES: ReadonlyMap<string, string> = new Map([
  [ErrorCode.PASSWORD_CONFIRMATION_MISMATCH, 'Пароли не совпадают'],
  [ErrorCode.PASSWORD_RESET_TOKEN_INVALID, 'Ссылка недействительна или уже использована'],
  [ErrorCode.PASSWORD_RESET_TOKEN_EXPIRED, 'Срок действия ссылки истёк'],
]);

const BROKEN_LINK_CODES: ReadonlySet<string> = new Set([
  ErrorCode.PASSWORD_RESET_TOKEN_INVALID,
  ErrorCode.PASSWORD_RESET_TOKEN_EXPIRED,
]);


/** Переводит ошибку `/auth/reset-password` в текст для пользователя. */
export function getResetPasswordErrorMessage(error: unknown): string {
  const errorCode = getApiErrorCode(error);

  return (errorCode && MESSAGES.get(errorCode)) || DEFAULT_MESSAGE;
}


/** Ссылка из письма больше не работает: поможет только новое письмо, а не повторная отправка формы. */
export function isResetLinkBroken(error: unknown): boolean {
  const errorCode = getApiErrorCode(error);

  return errorCode !== undefined && BROKEN_LINK_CODES.has(errorCode);
}
