import { ErrorCode } from "@/auth/domain/exceptions/error-code.enum";
import { DomainException } from "@/common/domain/domain.exception";

/** Сообщает, что переданное имя или фамилия пусты после обрезки пробелов. */
export class InvalidUserNameException extends DomainException {
  constructor() {
    super("First name and last name cannot be blank");
  }

  public getErrorCode(): string {
    return ErrorCode.INVALID_USER_NAME;
  }
}
