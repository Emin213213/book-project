import { HttpStatus } from "@nestjs/common";

import { ErrorCode } from "@/auth/domain/exceptions/error-code.enum";
import { DomainException } from "@/common/domain/domain.exception";

/** Сообщает, что администратор пытается изменить собственную учётную запись через админку. */
export class SelfUpdateForbiddenException extends DomainException {
  public override readonly statusCode = HttpStatus.FORBIDDEN;

  constructor() {
    super("You cannot update your own account via admin panel");
  }

  public getErrorCode(): string {
    return ErrorCode.SELF_UPDATE_FORBIDDEN;
  }
}
