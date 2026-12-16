import {Inject, Injectable} from "@nestjs/common";

import {SessionRevokedReason} from "@/auth/domain/enum/session-revoked-reason.enum";
import {ISessionRepository, SESSION_REPOSITORY} from "@/auth/domain/repositories/session.repository.interface";
import {AuthContext} from "@/common/application/auth/auth-context";

/** Отзывает сессию, с которой пришёл запрос: остальные устройства пользователя остаются в системе. */
@Injectable()
export class LogoutUserAction {
    constructor(
        @Inject(SESSION_REPOSITORY) private readonly sessionRepository: ISessionRepository,
    ) {}

    public async handle(auth: AuthContext): Promise<void> {
        await this.sessionRepository.revoke(auth.sessionId, SessionRevokedReason.LOGOUT);
    }
}
