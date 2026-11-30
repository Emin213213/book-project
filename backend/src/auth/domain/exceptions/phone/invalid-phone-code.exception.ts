import { ErrorCode } from "@/auth/domain/exceptions/error-code.enum";
import { DomainException } from "@/common/domain/domain.exception";

/** Сообщает, что введённый код не совпадает с отправленным. */
export class InvalidPhoneCodeException extends DomainException {
  constructor() {
    super("Phone code is invalid");
  }

  public getErrorCode(): string {
    return ErrorCode.INVALID_PHONE_CODE;
  }
}
