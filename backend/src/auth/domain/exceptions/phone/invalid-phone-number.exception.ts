import { ErrorCode } from "@/auth/domain/exceptions/error-code.enum";
import { DomainException } from "@/common/domain/domain.exception";

/** Сообщает, что номер не подходит ни под один поддерживаемый регион. */
export class InvalidPhoneNumberException extends DomainException {
  constructor() {
    super("Phone number is not valid for supported regions");
  }

  public getErrorCode(): string {
    return ErrorCode.INVALID_PHONE_NUMBER;
  }
}
