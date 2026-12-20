import { ErrorCode } from '@/auth/domain/exceptions/error-code.enum';
import { HttpStatus } from '@nestjs/common';

import { DomainException } from '@/common/domain/domain.exception';

/** Сообщает, что удаление системной роли запрещено. */
export class SystemRoleDeletionException extends DomainException {
  public override readonly statusCode = HttpStatus.FORBIDDEN;

  constructor() {
    super('System roles cannot be deleted');
  }

  public getErrorCode(): string {
    return ErrorCode.SYSTEM_ROLE_DELETION_FORBIDDEN;
  }
}
