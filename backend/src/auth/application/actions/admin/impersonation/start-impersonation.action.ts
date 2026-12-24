import { Inject, Injectable } from "@nestjs/common";

import type { RequestContext } from "@/auth/application/input/request-context";
import { SESSION_REPOSITORY } from "@/auth/domain/repositories/session.repository.interface";
import type { ISessionRepository } from "@/auth/domain/repositories/session.repository.interface";
import { USER_REPOSITORY } from "@/auth/domain/repositories/user.repository.interface";
import type { IUserRepository } from "@/auth/domain/repositories/user.repository.interface";
import type { AuthContext } from "@/common/application/auth/auth-context";
import type { Uuid } from "@/common/domain/value-objects/uuid.vo";

/** Открывает админу отдельную сессию от имени другого пользователя. */
@Injectable()
export class StartImpersonationAction {
  constructor(
    @Inject(SESSION_REPOSITORY) private readonly sessionRepository: ISessionRepository,
    @Inject(USER_REPOSITORY) private readonly userRepository: IUserRepository,
  ) {}

  public async handle(auth: AuthContext, targetId: Uuid, request: RequestContext): Promise<void> {
    // TODO 1: найти сессию админа по auth.sessionId
    // TODO 2: найти пользователя targetId вместе с правами
    // TODO 3: проверить правила через session.assertCanImpersonate
    // TODO 4: выдать токен имперсонации
  }
}
