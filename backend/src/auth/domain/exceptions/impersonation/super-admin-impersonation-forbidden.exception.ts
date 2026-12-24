import { HttpStatus } from "@nestjs/common";

import { ErrorCode } from "@/auth/domain/exceptions/error-code.enum";
import { DomainException } from "@/common/domain/domain.exception";

/** Сообщает, что под пользователем с ролью Super Admin входить нельзя. */
export class SuperAdminImpersonationForbiddenException extends DomainException {
  public override readonly statusCode = HttpStatus.FORBIDDEN;

  constructor() {
    super("Super Admin cannot be impersonated");
  }

  public getErrorCode(): string {
    return ErrorCode.SUPER_ADMIN_IMPERSONATION_FORBIDDEN;
  }
}
