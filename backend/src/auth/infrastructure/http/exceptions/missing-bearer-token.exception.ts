import { UnauthorizedException } from '@nestjs/common';

import { ErrorCode } from '@/common/infrastructure/http/error-code.enum';

export class MissingBearerTokenException extends UnauthorizedException {
  constructor() {
    super('Authorization header must contain a Bearer token');
  }

  public getErrorCode(): string {
    return ErrorCode.UNAUTHENTICATED;
  }
}
