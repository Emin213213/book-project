import { ErrorCode } from "@/auth/domain/exceptions/error-code.enum";
import { DomainException } from "@/common/domain/domain.exception";

/** Сообщает, что номер уже привязан к другому пользователю. */
export class UserPhoneAlreadyExistsException extends DomainException {
  constructor() {
    super("User with this phone already exists");
  }

  public getErrorCode(): string {
    return ErrorCode.PHONE_ALREADY_EXISTS;
  }
}
