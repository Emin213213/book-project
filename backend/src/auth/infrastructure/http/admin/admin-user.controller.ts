import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Put,
  Query,
  UseGuards,
} from "@nestjs/common";

import { AssignUserRoleAction } from "@/auth/application/actions/admin/user/assign-user-role.action";
import { RemoveUserRoleAction } from "@/auth/application/actions/admin/user/remove-user-role.action";
import { CreateUserAction } from "@/auth/application/actions/auth/create-user.action";
import { DeleteUserAction } from "@/auth/application/actions/admin/user/delete-user.action";
import { FindAllUsersAction } from "@/auth/application/actions/admin/user/find-all-users.action";
import { UpdateUserAction } from "@/auth/application/actions/admin/user/update-user.action";
import { AdminUpdateUserDto } from "@/auth/application/input/admin/admin-update-user.dto";
import { CreateUserDto } from "@/auth/application/input/create-user.dto";
import { ListUsersDto } from "@/auth/application/input/list-users.dto";
import { Permissions } from "@/auth/domain/constants/permission";
import { REQUIRED_PERMISSIONS } from "@/auth/infrastructure/decorators/required-permission.decorator";
import { AuthGuard } from "@/auth/infrastructure/http/guards/auth.guard";
import { PermissionGuard } from "@/auth/infrastructure/http/guards/permission.guard";
import type { AuthContext } from "@/common/application/auth/auth-context";
import { Uuid } from "@/common/domain/value-objects/uuid.vo";
import { CurrentUser } from "@/common/infrastructure/decorators/current-user.decorator";
import { PaginatedResource } from "@/common/infrastructure/http/resources/paginated.resource";

type AdminUser = {
  readonly id: string;
  readonly firstName: string | null;
  readonly lastName: string | null;
  readonly email: string;
  readonly roles: readonly { readonly id: string; readonly name: string; readonly slug: string }[];
  /** ISO-дата регистрации. */
  readonly createdAt: string;
};

@Controller("admin/users")
export class AdminUserController {
  constructor(
    private readonly findAllUsersAction: FindAllUsersAction,
    private readonly assignUserRoleAction: AssignUserRoleAction,
    private readonly removeUserRoleAction: RemoveUserRoleAction,
    private readonly createUserAction: CreateUserAction,
    private readonly updateUserAction: UpdateUserAction,
    private readonly deleteUserAction: DeleteUserAction,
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
      createdAt: user.createdAt.toISOString(),
    }));

    return PaginatedResource.make(items, total, context);
  }


  @Post()
  @UseGuards(AuthGuard, PermissionGuard)
  @REQUIRED_PERMISSIONS([Permissions.CREATE_USERS])
  public async create(@Body() context: CreateUserDto): Promise<void> {
    await this.createUserAction.handle(context);
  }

  @Patch(":userId")
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(AuthGuard, PermissionGuard)
  @REQUIRED_PERMISSIONS([Permissions.UPDATE_USERS])
  public async update(
    @Param("userId", new ParseUUIDPipe()) userId: string,
    @Body() context: AdminUpdateUserDto,
    @CurrentUser() auth: AuthContext,
  ): Promise<void> {
    await this.updateUserAction.handle(auth.user, Uuid.fromString(userId), context);
  }

  @Delete(":userId")
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(AuthGuard, PermissionGuard)
  @REQUIRED_PERMISSIONS([Permissions.DELETE_USERS])
  public async delete(
    @Param("userId", new ParseUUIDPipe()) userId: string,
    @CurrentUser() auth: AuthContext,
  ): Promise<void> {
    await this.deleteUserAction.handle(Uuid.fromString(userId), auth.user);
  }

  @Put(":userId/roles/:roleId")
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(AuthGuard, PermissionGuard)
  @REQUIRED_PERMISSIONS([Permissions.UPDATE_USERS])
  public async assignRole(
    @Param("userId", new ParseUUIDPipe()) userId: string,
    @Param("roleId", new ParseUUIDPipe()) roleId: string,
    @CurrentUser() auth: AuthContext,
  ): Promise<void> {
    await this.assignUserRoleAction.handle(
      auth.user,
      Uuid.fromString(userId),
      Uuid.fromString(roleId),
    );
  }


  @Delete(":userId/roles/:roleId")
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(AuthGuard, PermissionGuard)
  @REQUIRED_PERMISSIONS([Permissions.UPDATE_USERS])
  public async removeRole(
    @Param("userId", new ParseUUIDPipe()) userId: string,
    @Param("roleId", new ParseUUIDPipe()) roleId: string,
    @CurrentUser() auth: AuthContext,
  ): Promise<void> {
    await this.removeUserRoleAction.handle(
      auth.user,
      Uuid.fromString(userId),
      Uuid.fromString(roleId),
    );
  }
}
