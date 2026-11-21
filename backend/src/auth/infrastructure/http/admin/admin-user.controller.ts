import {
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Put,
  Query,
  UseGuards,
} from "@nestjs/common";

import { AssignUserRoleAction } from "@/auth/application/actions/admin/user/assign-user-role.action";
import { RemoveUserRoleAction } from "@/auth/application/actions/admin/user/remove-user-role.action";
import { FindAllUsersAction } from "@/auth/application/actions/find-all-users.action";
import { ListUsersDto } from "@/auth/application/input/list-users.dto";
import { Permissions } from "@/auth/domain/constants/permission";
import { REQUIRED_PERMISSIONS } from "@/auth/infrastructure/decorators/required-permission.decorator";
import { AuthGuard } from "@/auth/infrastructure/http/guards/auth.guard";
import { PermissionGuard } from "@/auth/infrastructure/http/guards/permission.guard";
import { PaginatedResource } from "@/common/infrastructure/http/resources/paginated.resource";

import { Uuid } from "@/common/domain/value-objects/uuid.vo";

type AdminUser = {
  readonly id: string;
  readonly firstName: string | null;
  readonly lastName: string | null;
  readonly email: string;
  readonly roles: readonly { readonly id: string; readonly name: string; readonly slug: string }[];
};

@Controller("admin/users")
export class AdminUserController {
  constructor(
    private readonly findAllUsersAction: FindAllUsersAction,
    private readonly assignUserRoleAction: AssignUserRoleAction,
    private readonly removeUserRoleAction: RemoveUserRoleAction,
  ) {}

  @Get()
  @UseGuards(AuthGuard, PermissionGuard)
  @REQUIRED_PERMISSIONS([Permissions.VIEW_USERS])
  public async findAll(@Query() context: ListUsersDto): Promise<PaginatedResource<AdminUser>> {

    const [users, total] = await this.findAllUsersAction.handle(context);
    const items = users.map((user): AdminUser => ({
      id: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email.value,
      roles: user.role.map(({ id, name, slug }) => ({ id, name, slug })),
    }));

    return PaginatedResource.make(items, total, context);
  }


  @Put(":userId/roles/:roleId")
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(AuthGuard, PermissionGuard)
  @REQUIRED_PERMISSIONS([Permissions.MANAGE_USER_ROLES])
  public async assignRole(
    @Param("userId", new ParseUUIDPipe()) userId: string,
    @Param("roleId", new ParseUUIDPipe()) roleId: string,
  ): Promise<void> {
    await this.assignUserRoleAction.handle(Uuid.fromString(userId), Uuid.fromString(roleId));
  }


  @Delete(":userId/roles/:roleId")
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(AuthGuard, PermissionGuard)
  @REQUIRED_PERMISSIONS([Permissions.MANAGE_USER_ROLES])
  public async removeRole(
    @Param("userId", new ParseUUIDPipe()) userId: string,
    @Param("roleId", new ParseUUIDPipe()) roleId: string,
  ): Promise<void> {
    await this.removeUserRoleAction.handle(Uuid.fromString(userId), Uuid.fromString(roleId));
  }
}
