import { DomainException } from "@/common/domain/domain.exception";

import { ErrorCode } from "./error-code.enum";

/** Сообщает, что категорию пытаются вложить в саму себя или в своего потомка. */
export class CategoryCycleException extends DomainException {
  constructor() {
    super("Category cannot be moved into itself or its own subcategory");
  }

  getErrorCode(): string {
    return ErrorCode.CATEGORY_CYCLE;
  }
}
