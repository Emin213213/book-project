import { ErrorCode } from "@/auth/domain/exceptions/error-code.enum";
import { DomainException } from "@/common/domain/domain.exception";

/** Сообщает, что код для номера не запрашивали или срок его действия истёк. */
export class PhoneCodeExpiredException extends DomainException {
  constructor() {
    super("Phone code has expired or was not requested");
  }

  public getErrorCode(): string {
    return ErrorCode.PHONE_CODE_EXPIRED;
  }
}
