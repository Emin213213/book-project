import { ErrorCode } from "@/auth/domain/exceptions/error-code.enum";
import { DomainException } from "@/common/domain/domain.exception";

/** Сообщает, что в запросе на изменение пользователя нет ни одного поля. */
export class EmptyUserUpdateException extends DomainException {
  constructor() {
    super("Provide at least one field to update");
  }

  public getErrorCode(): string {
    return ErrorCode.EMPTY_USER_UPDATE;
  }
}
