import { DomainException } from "@/common/domain/domain.exception";
import { ErrorCode } from "@/common/infrastructure/http/error-code.enum";

/** Сообщает, что строка не соответствует формату UUID. */
export class InvalidUuidException extends DomainException {
  constructor() {
    super("Invalid UUID format");
  }

  public getErrorCode(): string {
    return ErrorCode.INVALID_UUID;
  }
}
