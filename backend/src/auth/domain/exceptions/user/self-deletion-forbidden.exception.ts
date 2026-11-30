import { HttpStatus } from "@nestjs/common";

import { ErrorCode } from "@/auth/domain/exceptions/error-code.enum";
import { DomainException } from "@/common/domain/domain.exception";

/** Сообщает, что пользователь пытается удалить собственную учётную запись. */
export class SelfDeletionForbiddenException extends DomainException {
  public override readonly statusCode = HttpStatus.FORBIDDEN;

  constructor() {
    super("You cannot delete your own account");
  }

  public getErrorCode(): string {
    return ErrorCode.SELF_DELETION_FORBIDDEN;
  }
}
