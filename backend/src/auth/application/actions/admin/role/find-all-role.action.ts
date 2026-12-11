import {Inject, Injectable} from "@nestjs/common";

import type {FindAllRolesDto} from "@/auth/application/input/admin/role/findAllRoles.dto";
import type {IRoleRepository} from "@/auth/domain/repositories/role.repository.interface";
import {ROLE_REPOSITORY} from "@/auth/domain/repositories/role.repository.interface";
import type {Role} from "@/auth/domain/entities/role.entity";

/** Получает роли с фильтром по названию. */
@Injectable()
export class FindAllRoleAction {
  constructor(
    @Inject(ROLE_REPOSITORY)
    private readonly roleRepository: IRoleRepository,
  ) {}

  public async handle(context: FindAllRolesDto): Promise<Role[]> {
    return this.roleRepository.findAll(context.role);
  }
}
