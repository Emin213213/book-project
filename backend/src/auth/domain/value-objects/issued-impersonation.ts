import type { Session } from "@/auth/domain/entities/session.entity";
import type { Uuid } from "@/common/domain/value-objects/uuid.vo";

/** Токен имперсонации. Refresh-токена нет намеренно: по истечении срока админ входит заново. */
export class IssuedImpersonation {
  public readonly expiresAt: Date;
  public readonly sessionId: Uuid;

  constructor(public readonly accessToken: string, session: Session) {
    this.expiresAt = session.accessTokenValidUntil;
    this.sessionId = session.id;
  }
}
