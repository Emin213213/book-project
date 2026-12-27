import { HttpStatus } from "@nestjs/common";

import { ErrorCode } from "@/auth/domain/exceptions/error-code.enum";
import { DomainException } from "@/common/domain/domain.exception";

/** Сообщает, что админ пытается войти под самим собой. */
export class SelfImpersonationForbiddenException extends DomainException {
  public override readonly statusCode = HttpStatus.FORBIDDEN;

  constructor() {
    super("You cannot impersonate yourself");
  }

  public getErrorCode(): string {
    return ErrorCode.SELF_IMPERSONATION_FORBIDDEN;
  }
}
