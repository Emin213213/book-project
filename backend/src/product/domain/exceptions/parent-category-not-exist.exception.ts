import { DomainException } from "@/common/domain/domain.exception";

import { ErrorCode } from "./error-code.enum";

export class ParentCategoryNotExistException extends DomainException {
  constructor() {
    super("Parent category not exist");
  }

  getErrorCode(): string {
    return ErrorCode.PARENT_CATEGORY_NOT_EXIST;
  }
}
