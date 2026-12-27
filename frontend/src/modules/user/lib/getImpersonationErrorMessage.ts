import { getApiErrorCode } from "@/shared/api/getApiErrorCode";

import { ErrorCode } from "../model/user.types";

const DEFAULT_MESSAGE = "Не вдалося увійти як користувач. Спробуйте ще раз";

const MESSAGES: ReadonlyMap<string, string> = new Map([
  [ErrorCode.SELF_IMPERSONATION_FORBIDDEN, "Не можна увійти у власний акаунт"],
  [ErrorCode.SUPER_ADMIN_IMPERSONATION_FORBIDDEN, "Увійти як Super Admin не можна"],
  [ErrorCode.IMPERSONATION_PRIVILEGE_ESCALATION, "Користувач має права, яких немає у вас"],
  [ErrorCode.NESTED_IMPERSONATION_FORBIDDEN, "Спершу вийдіть з поточного користувача"],
  [ErrorCode.USER_NOT_FOUND, "Користувача не знайдено"],
]);

export function getImpersonationErrorMessage(error: unknown): string {
  const errorCode = getApiErrorCode(error);

  return (errorCode && MESSAGES.get(errorCode)) || DEFAULT_MESSAGE;
}
