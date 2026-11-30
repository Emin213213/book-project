import { HttpStatus } from "@nestjs/common";

import { ErrorCode } from "@/auth/domain/exceptions/error-code.enum";
import { DomainException } from "@/common/domain/domain.exception";

/** Сообщает, что пользователя с ролью Super Admin удалять нельзя. */
export class SuperAdminDeletionForbiddenException extends DomainException {
  public override readonly statusCode = HttpStatus.FORBIDDEN;

  constructor() {
    super("Super Admin cannot be deleted");
  }

  public getErrorCode(): string {
    return ErrorCode.SUPER_ADMIN_DELETION_FORBIDDEN;
  }
}
