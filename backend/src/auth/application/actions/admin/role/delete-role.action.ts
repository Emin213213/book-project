import {ForbiddenException, Inject, Injectable} from "@nestjs/common";

import type {Uuid} from "@/common/domain/value-objects/uuid.vo";
import {RoleNotFoundException} from "@/auth/domain/exceptions/role/role-not-found.exception";
import type {IRoleRepository} from "@/auth/domain/repositories/role.repository.interface";
import {ROLE_REPOSITORY} from "@/auth/domain/repositories/role.repository.interface";
import {SystemRoleDeletionException} from "@/auth/domain/exceptions/role/system-role-deletion.exception";

/** Находит и удаляет роль по UUID. */
@Injectable()
export class DeleteRoleAction {
    constructor(
        @Inject(ROLE_REPOSITORY) private readonly roleRepository: IRoleRepository,
    ) {
    }

    public async handle(id: Uuid): Promise<void> {
        const role = await this.roleRepository.findById(id);
        if (role === undefined) {
            throw new RoleNotFoundException(id.toString());
        }

        if (role.isSystem) {
            throw new SystemRoleDeletionException();
        }

        await this.roleRepository.delete(id);
    }
}
