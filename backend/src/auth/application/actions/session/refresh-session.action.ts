import { Inject, Injectable } from "@nestjs/common";

import type { RequestContext } from "@/auth/application/input/request-context";
import { RefreshSessionService } from "@/auth/application/services/session/refresh-session.service";
import { TokenHasher } from "@/auth/application/services/token.hasher";
import type { ISessionRepository } from "@/auth/domain/repositories/session.repository.interface";
import { SESSION_REPOSITORY } from "@/auth/domain/repositories/session.repository.interface";
import type { IssuedTokens } from "@/auth/domain/value-objects/issued-tokens";
import { InvalidSessionException } from "@/auth/infrastructure/http/exceptions/invalid-session.exception";
import {RefreshTokenDto} from "@/auth/application/input/session/refresh-token.dto";

/** Обновляет токены сессии и отзывает её при повторном использовании refresh. */
@Injectable()
export class RefreshSessionAction {
  constructor(
     @Inject(SESSION_REPOSITORY) private readonly sessionRepository: ISessionRepository,
     private readonly tokenHasher: TokenHasher,
     private readonly refreshSessionService: RefreshSessionService,
  ) {}

  public async handle(request: RequestContext, context:RefreshTokenDto): Promise<IssuedTokens> {
    const hash = this.tokenHasher.hash(context.refreshToken);

      const result = await this.sessionRepository.withLockedRefreshSession(
        hash,
        (session, repository) => this.refreshSessionService.refresh(session, repository, hash, request),
      );

    if (!result.ok) {
      throw new InvalidSessionException();
    }

    return result.tokens;
  }
}
