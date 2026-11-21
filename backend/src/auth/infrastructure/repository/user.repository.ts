import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { QueryFailedError, Repository, SelectQueryBuilder } from 'typeorm';
import { User } from '../../domain/entities/user.entity';
import type { IUserRepository } from '../../domain/repositories/user.repository.interface';
import {Email} from "@/auth/domain/value-objects/email.vo";
import type { Uuid } from "@/common/domain/value-objects/uuid.vo";


@Injectable()
export class UserRepository implements IUserRepository {
  constructor(
    @InjectRepository(User)
    private readonly repository: Repository<User>,
  ) {}

  public findById(userId: Uuid): Promise<User | null> {
    return this.repository.findOneBy({ id: userId.toString() });
  }

    public async addRole(userId: Uuid, roleId: Uuid): Promise<void> {
    try {
      await this.repository
        .createQueryBuilder()
        .relation(User, 'role')
        .of(userId.toString())
        .add(roleId.toString());
    } catch (error: unknown) {
      if (
        error instanceof QueryFailedError &&
        'code' in error.driverError &&
        error.driverError.code === 'ER_DUP_ENTRY'
      ) {
        return;
      }

      throw error;
    }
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
        passwordResetToken:token
      }
    ]);
  }

async findVerificationToken(token:string) {
    return this.repository.findOne({
      where:{
        emailVerificationToken:token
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
    qb.andWhere('user.firstName LIKE :firstName', { firstName: `%${firstName}%` });
  }

  applyLastNameFilter(qb: SelectQueryBuilder<User>, lastName: string): void {
    qb.andWhere('user.lastName LIKE :lastName', { lastName: `%${lastName}%` });
  }

  applyEmailFilter(qb: SelectQueryBuilder<User>, email: string): void {
    qb.andWhere('user.email = :email', { email });
  }

  /** Оставляет пользователей, у которых есть хотя бы одна из указанных ролей. */
  applyRoleFilter(query: SelectQueryBuilder<User>, roleSlugs: readonly string[]): void {
    if (roleSlugs.length === 0) {
      return;
    }

    query.innerJoin(`${query.alias}.role`, 'filteredRole');
    query.andWhere('filteredRole.slug IN (:...roleSlugs)', { roleSlugs });
  }



}
