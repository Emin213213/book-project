import { HttpStatus } from "@nestjs/common";

import { DomainException } from "@/common/domain/domain.exception";
import { ErrorCode } from "@/common/infrastructure/http/error-code.enum";

/** Сообщает, что запрошенный ресурс не найден. */
export class ResourceNotExistsException extends DomainException {
  public override readonly statusCode = HttpStatus.NOT_FOUND;

  constructor(
    message: string,
    private readonly errorCode: string = ErrorCode.RESOURCE_NOT_FOUND,
  ) {
    super(message);
  }

  public getErrorCode(): string {
    return this.errorCode;
  }
}
