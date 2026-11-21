import { Inject, Injectable } from "@nestjs/common";

import { RoleNotFoundException } from "@/auth/domain/exceptions/role/role-not-found.exception";
import { UserNotFoundException } from "@/auth/domain/exceptions/user-not-found.exception";
import { ROLE_REPOSITORY } from "@/auth/domain/repositories/role.repository.interface";
import type { IRoleRepository } from "@/auth/domain/repositories/role.repository.interface";
import { USER_REPOSITORY } from "@/auth/domain/repositories/user.repository.interface";
import type { IUserRepository } from "@/auth/domain/repositories/user.repository.interface";
import { AccessDeniedException } from "@/common/domain/exceptions/access-denied.exception";
import type { Uuid } from "@/common/domain/value-objects/uuid.vo";

/** Снимает с пользователя системную роль Manager или Moderator. */
@Injectable()
export class RemoveUserRoleAction {
  constructor(
    @Inject(USER_REPOSITORY) private readonly userRepository: IUserRepository,
    @Inject(ROLE_REPOSITORY) private readonly roleRepository: IRoleRepository,
  ) {}

  public async handle(userId: Uuid, roleId: Uuid): Promise<void> {

    const user = await this.userRepository.findById(userId);

    if (!user) {
      throw new UserNotFoundException();
    }

    const role = await this.roleRepository.findById(roleId);
    if (!role) {
      throw new RoleNotFoundException(roleId.toString());
    }

    const isRemovableSlug = role.slug === "manager" || role.slug === "moderator";
    if (!role.isSystem || !isRemovableSlug) {
      throw new AccessDeniedException("Only Manager and Moderator roles can be removed");
    }

    await this.userRepository.removeRole(userId, roleId);
  }
}
