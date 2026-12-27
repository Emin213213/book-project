import { HttpStatus } from "@nestjs/common";

import { ErrorCode } from "@/auth/domain/exceptions/error-code.enum";
import { DomainException } from "@/common/domain/domain.exception";

/** Сообщает, что имперсонацию пытаются начать изнутри другой имперсонации. */
export class NestedImpersonationForbiddenException extends DomainException {
  public override readonly statusCode = HttpStatus.FORBIDDEN;

  constructor() {
    super("You cannot start impersonation while already impersonating");
  }

  public getErrorCode(): string {
    return ErrorCode.NESTED_IMPERSONATION_FORBIDDEN;
  }
}
