import { ForbiddenException as NestForbiddenException } from '@nestjs/common';

import { ErrorCode } from '@/common/infrastructure/http/error-code.enum';

/** Ошибка доступа при отсутствии необходимых прав. */
export class ForbiddenException extends NestForbiddenException {
  constructor() {
    super('Insufficient permissions');
  }

  public getErrorCode(): string {
    return ErrorCode.FORBIDDEN;
  }
}
