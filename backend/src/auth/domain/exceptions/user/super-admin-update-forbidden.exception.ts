import { HttpStatus } from "@nestjs/common";

import { ErrorCode } from "@/auth/domain/exceptions/error-code.enum";
import { DomainException } from "@/common/domain/domain.exception";

/** Сообщает, что данные пользователя с ролью Super Admin изменять нельзя. */
export class SuperAdminUpdateForbiddenException extends DomainException {
  public override readonly statusCode = HttpStatus.FORBIDDEN;

  constructor() {
    super("Super Admin cannot be updated");
  }

  public getErrorCode(): string {
    return ErrorCode.SUPER_ADMIN_UPDATE_FORBIDDEN;
  }
}
