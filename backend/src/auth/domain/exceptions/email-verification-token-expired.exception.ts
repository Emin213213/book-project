import { ErrorCode } from "@/auth/domain/exceptions/error-code.enum";
import { DomainException } from "@/common/domain/domain.exception";

/** Сообщает, что ссылка подтверждения email найдена, но срок её действия истёк. */
export class EmailVerificationTokenExpiredException extends DomainException {
  constructor() {
    super("Email verification link has expired");
  }

  public getErrorCode(): string {
    return ErrorCode.EMAIL_VERIFICATION_TOKEN_EXPIRED;
  }
}
