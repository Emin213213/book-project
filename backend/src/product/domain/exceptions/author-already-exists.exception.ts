import { DomainException } from "@/common/domain/domain.exception";
import { ErrorCode } from "@/product/domain/exceptions/error-code.enum";

export class AuthorAlreadyExistsException extends DomainException {
  constructor() {
    super("Author already exists");
  }

  getErrorCode(): string {
    return ErrorCode.AUTHOR_ALREADY_EXISTS;
  }
}
