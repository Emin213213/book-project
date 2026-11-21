import { HttpStatus } from '@nestjs/common';

import { DomainException } from '@/common/domain/domain.exception';

/** Сообщает, что удаление системной роли запрещено. */
export class SystemRoleDeletionException extends DomainException {
  public override readonly statusCode = HttpStatus.FORBIDDEN;

  constructor() {
    super('System roles cannot be deleted');
  }

  public getErrorCode(): string {
    return 'SYSTEM_ROLE_DELETION_FORBIDDEN';
  }
}
