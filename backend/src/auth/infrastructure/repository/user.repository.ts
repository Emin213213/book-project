import {Injectable} from '@nestjs/common';
import {InjectRepository} from '@nestjs/typeorm';
import {Repository, SelectQueryBuilder} from 'typeorm';
import {User} from '../../domain/entities/user.entity';
import type {IUserRepository} from '../../domain/repositories/user.repository.interface';
import {Email} from "@/auth/domain/value-objects/email.vo";
import type {Uuid} from "@/common/domain/value-objects/uuid.vo";


@Injectable()
export class UserRepository implements IUserRepository {
    constructor(
        @InjectRepository(User)
        private readonly repository: Repository<User>,
    ) {
    }

    public findById(userId: Uuid): Promise<User | null> {
        return this.repository.findOne({
            where: {id: userId.toString()},
            relations: {role: true},
        });
    }

    public findByIdWithPermissions(userId: Uuid): Promise<User | null> {
        return this.repository.findOne({
            where: {id: userId.toString()},
            relations: {role: {permissions: true}},
        });
    }

    public findByPhone(phone: string): Promise<User | null> {
        return this.repository.findOne({
            where: {phone},
            relations: {role: true},
        });
    }

    
    public async deleteById(userId: Uuid): Promise<boolean> {
        const result = await this.repository.delete(userId.toString());
        return (result.affected ?? 0) > 0;
    }

    public async replaceRole(userId: Uuid, roleId: Uuid): Promise<void> {
        await this.repository.manager.transaction(async (entityManager): Promise<void> => {
            await entityManager
                .createQueryBuilder()
                .delete()
                .from('user_roles')
                .where('user_id = :userId', {userId: userId.toString()})
                .execute();

            await entityManager
                .createQueryBuilder()
                .insert()
                .into('user_roles')
                .values({user_id: userId.toString(), role_id: roleId.toString()})
                .execute();
        });
    }

    public async removeRole(userId: Uuid, roleId: Uuid): Promise<void> {
        await this.repository
            .createQueryBuilder()
            .relation(User, 'role')
            .of(userId.toString())
            .remove(roleId.toString());
    }

    public save(user: User): Promise<User> {
        return this.repository.save(user);
    }

    async findByEmail(email: Email): Promise<User | null> {
        return this.repository.findOne({
            where: {
                email: email,
            },
        });
    }


    async findByResetToken(token: string): Promise<User | null> {
        return this.repository.findOneBy([
            {
                passwordResetToken: token
            }
        ]);
    }

    async findVerificationToken(token: string) {
        return this.repository.findOne({
            where: {
                emailVerificationToken: token
            }
        })
    }

    createBaseQuery(): SelectQueryBuilder<User> {
        return this.repository
            .createQueryBuilder('user')
            .leftJoinAndSelect('user.role', 'userRole')
            .orderBy('user.id', 'ASC');
    }

    applyFirstNameFilter(qb: SelectQueryBuilder<User>, firstName: string): void {
        qb.andWhere('user.firstName LIKE :firstName', {firstName: `%${firstName}%`});
    }

    applyLastNameFilter(qb: SelectQueryBuilder<User>, lastName: string): void {
        qb.andWhere('user.lastName LIKE :lastName', {lastName: `%${lastName}%`});
    }

    applyEmailFilter(qb: SelectQueryBuilder<User>, email: string): void {
        qb.andWhere('user.email = :email', {email});
    }

    applyEmailSearchFilter(qb: SelectQueryBuilder<User>, emailPart: string): void {
        const escaped = emailPart.replace(/[\\%_]/g, (char) => `\\${char}`);
        qb.andWhere('user.email LIKE :emailSearch', {emailSearch: `%${escaped}%`});
    }

    applyHasRoleFilter(query: SelectQueryBuilder<User>): void {
        query.andWhere('userRole.id IS NOT NULL');
    }

    applyRoleFilter(query: SelectQueryBuilder<User>, roleSlugs: readonly string[]): void {
        if (roleSlugs.length === 0) {
            return;
        }

        query.innerJoin(`${query.alias}.role`, 'filteredRole');
        query.andWhere('filteredRole.slug IN (:...roleSlugs)', {roleSlugs});
    }
}
