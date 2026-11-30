import { Inject, Injectable } from "@nestjs/common";

import { SelfDeletionForbiddenException } from "@/auth/domain/exceptions/user/self-deletion-forbidden.exception";
import { SuperAdminDeletionForbiddenException } from "@/auth/domain/exceptions/user/super-admin-deletion-forbidden.exception";
import { UserNotFoundException } from "@/auth/domain/exceptions/user-not-found.exception";
import { USER_REPOSITORY } from "@/auth/domain/repositories/user.repository.interface";
import type { IUserRepository } from "@/auth/domain/repositories/user.repository.interface";
import type { AuthUser } from "@/common/application/auth/auth-user";
import type { Uuid } from "@/common/domain/value-objects/uuid.vo";

const SUPER_ADMIN_SLUG = "super-admin";

@Injectable()
export class DeleteUserAction {
  constructor(@Inject(USER_REPOSITORY) private readonly userRepository: IUserRepository) {}

  public async handle(targetId: Uuid, actor: AuthUser): Promise<void> {
    if (actor.id.equals(targetId)) {
      throw new SelfDeletionForbiddenException();
    }

    const target = await this.userRepository.findById(targetId);
    if (!target) {
      throw new UserNotFoundException();
    }

    if (target.role.some((role) => role.slug === SUPER_ADMIN_SLUG)) {
      throw new SuperAdminDeletionForbiddenException();
    }

    const deleted = await this.userRepository.deleteById(targetId);
    if (!deleted) {
      throw new UserNotFoundException();
    }
  }
}
