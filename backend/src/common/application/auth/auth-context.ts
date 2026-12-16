
import {AuthUser} from "@/common/application/auth/auth-user";
import {Uuid} from "@/common/domain/value-objects/uuid.vo";

export class AuthContext {
    constructor(
        public readonly user: AuthUser,
        public readonly sessionId: Uuid,
        public readonly permissions?: Set<string>,
    ) {}
}