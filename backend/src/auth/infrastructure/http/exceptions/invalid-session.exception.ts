import { UnauthorizedException } from '@nestjs/common';

import { ErrorCode } from '@/auth/domain/exceptions/error-code.enum';

export class InvalidSessionException extends UnauthorizedException {
  constructor() {
    super('Session is invalid or expired');
  }

  public getErrorCode(): string {
    return ErrorCode.INVALID_SESSION;
  }
}
