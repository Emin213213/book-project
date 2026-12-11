import {getApiErrorCode} from "@/shared/api/getApiErrorCode";
import {ErrorCode} from "@/modules/user";



const DEFAULT_MESSAGE = "Не вдалося зберегти зміни. Перевірте дані та спробуйте ще раз";

const MESSAGES: ReadonlyMap<string, string> = new Map([
  [ErrorCode.USER_EMAIL_ALREADY_EXISTS, "Цей email вже використовує інший користувач"],
  [ErrorCode.INVALID_FORMAT_EMAIL, "Некоректний email"],
  [ErrorCode.INVALID_USER_NAME, "Ім’я та прізвище не можуть бути порожніми"],
  [ErrorCode.EMPTY_USER_UPDATE, "Немає змін для збереження"],
  [ErrorCode.SELF_UPDATE_FORBIDDEN, "Власний акаунт не можна змінювати через адмінку"],
  [ErrorCode.SUPER_ADMIN_UPDATE_FORBIDDEN, "Дані Super Admin змінювати не можна"],
  [ErrorCode.USER_NOT_FOUND, "Користувача не знайдено — можливо, його вже видалили"],
]);


export function getAdminUserErrorMessage(error: unknown): string {
  const errorCode = getApiErrorCode(error);

  return (errorCode && MESSAGES.get(errorCode)) || DEFAULT_MESSAGE;
}
