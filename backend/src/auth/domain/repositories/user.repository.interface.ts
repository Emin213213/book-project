import type {SelectQueryBuilder} from 'typeorm';
import {User} from '../entities/user.entity';
import {Email} from "@/auth/domain/value-objects/email.vo";
import type { Uuid } from "@/common/domain/value-objects/uuid.vo";


export const USER_REPOSITORY = Symbol('USER_REPOSITORY');

export interface  IUserRepository {
    save(user: User): Promise<User>;

    findById(userId: Uuid): Promise<User | null>;

    findByIdWithPermissions(userId: Uuid): Promise<User | null>;

    deleteById(userId: Uuid): Promise<boolean>;

    replaceRole(userId: Uuid, roleId: Uuid): Promise<void>;

    removeRole(userId: Uuid, roleId: Uuid): Promise<void>;


    findByEmail(email: Email | undefined): Promise<User | null>;

    findByPhone(phone:string ): Promise<User | null>


    findByResetToken(token: string): Promise<User | null>;

    findVerificationToken(token:string): Promise<User | null>;

    createBaseQuery(): SelectQueryBuilder<User>;

    applyFirstNameFilter(qb: SelectQueryBuilder<User>, firstName: string): void;

    applyLastNameFilter(qb: SelectQueryBuilder<User>, lastName: string): void;

    applyEmailFilter(qb: SelectQueryBuilder<User>, email: string): void;

    applyEmailSearchFilter(qb: SelectQueryBuilder<User>, emailPart: string): void;

    applyHasRoleFilter(query: SelectQueryBuilder<User>): void;

    applyRoleFilter(query: SelectQueryBuilder<User>, roleSlugs: readonly string[]): void;

}
