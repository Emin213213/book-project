import { Inject, Injectable } from "@nestjs/common";

import { RoleNotFoundException } from "@/auth/domain/exceptions/role/role-not-found.exception";
import { SelfUpdateForbiddenException } from "@/auth/domain/exceptions/user/self-update-forbidden.exception";
import { SuperAdminUpdateForbiddenException } from "@/auth/domain/exceptions/user/super-admin-update-forbidden.exception";
import { UserNotFoundException } from "@/auth/domain/exceptions/user-not-found.exception";
import { ROLE_REPOSITORY } from "@/auth/domain/repositories/role.repository.interface";
import type { IRoleRepository } from "@/auth/domain/repositories/role.repository.interface";
import { USER_REPOSITORY } from "@/auth/domain/repositories/user.repository.interface";
import type { IUserRepository } from "@/auth/domain/repositories/user.repository.interface";
import type { AuthUser } from "@/common/application/auth/auth-user";
import { AccessDeniedException } from "@/common/domain/exceptions/access-denied.exception";
import type { Uuid } from "@/common/domain/value-objects/uuid.vo";

/** Снимает с пользователя системную роль Manager или Moderator. */
@Injectable()
export class RemoveUserRoleAction {
  constructor(
    @Inject(USER_REPOSITORY) private readonly userRepository: IUserRepository,
    @Inject(ROLE_REPOSITORY) private readonly roleRepository: IRoleRepository,
  ) {}

  public async handle(actor: AuthUser, userId: Uuid, roleId: Uuid): Promise<void> {
    if (actor.id.equals(userId)) {
      throw new SelfUpdateForbiddenException();
    }

    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new UserNotFoundException();
    }

    if (user.isSuperAdmin()) {
      throw new SuperAdminUpdateForbiddenException();
    }

    const role = await this.roleRepository.findById(roleId);
    if (!role) {
      throw new RoleNotFoundException(roleId.toString());
    }

    if (!role.canBeAssignedToStaff()) {
      throw new AccessDeniedException("Only Manager and Moderator roles can be removed");
    }

    await this.userRepository.removeRole(userId, roleId);
  }
}
