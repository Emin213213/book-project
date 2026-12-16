import { ErrorCode } from "@/auth/domain/exceptions/error-code.enum";
import { DomainException } from "@/common/domain/domain.exception";

/** Сообщает, что ссылка сброса пароля найдена, но срок её действия истёк. */
export class PasswordResetTokenExpiredException extends DomainException {
  constructor() {
    super("Password reset link has expired");
  }

  public getErrorCode(): string {
    return ErrorCode.PASSWORD_RESET_TOKEN_EXPIRED;
  }
}
