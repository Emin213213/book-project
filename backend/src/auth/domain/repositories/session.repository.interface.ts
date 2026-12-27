import { Session } from '../entities/session.entity';
import {Uuid} from "@/common/domain/value-objects/uuid.vo";

export const SESSION_REPOSITORY = Symbol('SESSION_REPOSITORY');

export interface ISessionRepository {

  withLockedRefreshSession<T>(
    hash: string,
    operation: (session: Session | undefined, repository: ISessionRepository) => Promise<T>,
  ): Promise<T>;

  save(session: Session): Promise<Session>;

  findActiveByAccessTokenHash(hash: string): Promise<Session | null>;

  findActiveById(sessionId: Uuid): Promise<Session | null>;

  findByRefreshTokenHash(hash: string): Promise<Session | undefined>;

  findByPreviousRefreshTokenHash(hash: string): Promise<Session | undefined>;

  revoke(sessionId: Uuid, reason: string): Promise<void>;

  revokeAllForUser(userId: Uuid): Promise<void>;
}
