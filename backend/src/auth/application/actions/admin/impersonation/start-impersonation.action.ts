import { Inject, Injectable } from "@nestjs/common";

import type { RequestContext } from "@/auth/application/input/request-context";
import { SessionIssuer } from "@/auth/application/services/session/session-issuer.service";
import { UserNotFoundException } from "@/auth/domain/exceptions/user-not-found.exception";
import { SESSION_REPOSITORY } from "@/auth/domain/repositories/session.repository.interface";
import type { ISessionRepository } from "@/auth/domain/repositories/session.repository.interface";
import { USER_REPOSITORY } from "@/auth/domain/repositories/user.repository.interface";
import type { IUserRepository } from "@/auth/domain/repositories/user.repository.interface";
import type { IssuedImpersonation } from "@/auth/domain/value-objects/issued-impersonation";
import { InvalidSessionException } from "@/auth/infrastructure/http/exceptions/invalid-session.exception";
import type { AuthContext } from "@/common/application/auth/auth-context";
import type { Uuid } from "@/common/domain/value-objects/uuid.vo";

/** Открывает админу отдельную сессию от имени другого пользователя. */
@Injectable()
export class StartImpersonationAction {
  constructor(
    @Inject(SESSION_REPOSITORY) private readonly sessionRepository: ISessionRepository,
    @Inject(USER_REPOSITORY) private readonly userRepository: IUserRepository,
    private readonly sessionIssuer: SessionIssuer,
  ) {}

  public async handle(
    auth: AuthContext,
    targetId: Uuid,
    request: RequestContext,
  ): Promise<IssuedImpersonation> {
    const session = await this.sessionRepository.findActiveById(auth.sessionId);
    if (!session) {
      throw new InvalidSessionException();
    }

    const target = await this.userRepository.findByIdWithPermissions(targetId);
    if (!target) {
      throw new UserNotFoundException();
    }

    session.assertCanImpersonate(target);

    return this.sessionIssuer.issueImpersonation(session.user, target, request);
  }
}
