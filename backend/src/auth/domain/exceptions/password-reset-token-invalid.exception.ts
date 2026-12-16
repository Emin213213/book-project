import { ErrorCode } from "@/auth/domain/exceptions/error-code.enum";
import { DomainException } from "@/common/domain/domain.exception";

/**
 * Сообщает, что по токену из ссылки сброса пароля никто не найден: токен выдуман, уже
 * использован или отменён. Намеренно не говорит, существует ли пользователь.
 */
export class PasswordResetTokenInvalidException extends DomainException {
  constructor() {
    super("Password reset link is invalid");
  }

  public getErrorCode(): string {
    return ErrorCode.PASSWORD_RESET_TOKEN_INVALID;
  }
}
