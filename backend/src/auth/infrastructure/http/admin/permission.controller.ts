import { Controller, Get, UseGuards } from '@nestjs/common';

import { FindAllPermissionAction } from '@/auth/application/actions/admin/permission/find-all-permission.action';
import { PermissionResource } from '@/auth/infrastructure/http/admin/resources/permission.resource';
import { AuthGuard } from '@/auth/infrastructure/http/guards/auth.guard';
import { Permissions,  } from '@/auth/domain/constants/permission';
import { PermissionGuard } from '@/auth/infrastructure/http/guards/permission.guard';
import {REQUIRED_PERMISSIONS} from "@/auth/infrastructure/decorators/required-permission.decorator";

@Controller('admin/permissions')
export class PermissionController {
  constructor(private readonly findAllPermissionAction: FindAllPermissionAction) {}

  @Get()
  @UseGuards(AuthGuard, PermissionGuard)
  @REQUIRED_PERMISSIONS([Permissions.VIEW_PERMISSIONS])
  public async findAll(): Promise<PermissionResource[]> {
    const permissions = await this.findAllPermissionAction.handle();

    return permissions.map((permission) => PermissionResource.make(permission));
  }

  public async  update():Promise<void> {

  }
}
