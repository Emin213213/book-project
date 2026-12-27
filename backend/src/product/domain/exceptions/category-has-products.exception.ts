import { DomainException } from "@/common/domain/domain.exception";

import { ErrorCode } from "./error-code.enum";

export class CategoryHasProductsException extends DomainException {
  constructor() {
    super("Category cannot be deleted while it has products");
  }

  getErrorCode(): string {
    return ErrorCode.CATEGORY_HAS_PRODUCTS;
  }
}
