import { HttpStatus } from "@nestjs/common";

import { ErrorCode } from "@/auth/domain/exceptions/error-code.enum";
import { DomainException } from "@/common/domain/domain.exception";

/** Сообщает, что у цели есть права, которых нет у самого админа. */
export class ImpersonationPrivilegeEscalationException extends DomainException {
  public override readonly statusCode = HttpStatus.FORBIDDEN;

  constructor() {
    super("You cannot impersonate a user with permissions you do not have");
  }

  public getErrorCode(): string {
    return ErrorCode.IMPERSONATION_PRIVILEGE_ESCALATION;
  }
}
