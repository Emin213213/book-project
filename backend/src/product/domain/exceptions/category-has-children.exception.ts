import { DomainException } from "@/common/domain/domain.exception";

import { ErrorCode } from "./error-code.enum";

export class CategoryHasChildrenException extends DomainException {
  constructor() {
    super("Category cannot be deleted while it has subcategories");
  }

  getErrorCode(): string {
    return ErrorCode.CATEGORY_HAS_CHILDREN;
  }
}
