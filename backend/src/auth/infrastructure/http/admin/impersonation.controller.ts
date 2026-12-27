import {Controller, Headers, Ip, Param, ParseUUIDPipe, Post, UseGuards} from "@nestjs/common";
import {StartImpersonationAction} from "@/auth/application/actions/admin/impersonation/start-impersonation.action";
import {AuthGuard} from "@/auth/infrastructure/http/guards/auth.guard";
import {PermissionGuard} from "@/auth/infrastructure/http/guards/permission.guard";
import {REQUIRED_PERMISSIONS} from "@/auth/infrastructure/decorators/required-permission.decorator";
import {Permissions} from "@/auth/domain/constants/permission";
import {CurrentUser} from "@/common/infrastructure/decorators/current-user.decorator";
import type {AuthContext} from "@/common/application/auth/auth-context";
import {ImpersonationResource} from "@/auth/infrastructure/http/admin/resources/impersonation.resource";
import {Uuid} from "@/common/domain/value-objects/uuid.vo";

@Controller('admin/users')

export class ImpersonationController {

    constructor(
        private readonly startImpersonationAction: StartImpersonationAction
    ) {}

    @Post(":userId/impersonation")
    @UseGuards(AuthGuard, PermissionGuard)
    @REQUIRED_PERMISSIONS([Permissions.IMPERSONATE_USERS])
    public async impersonate(
        @CurrentUser() auth: AuthContext,
        @Param("userId", new ParseUUIDPipe()) userId: string,
        @Ip() ip: string,
        @Headers("user-agent") userAgent?: string
    ): Promise<ImpersonationResource> {
        const impersonation = await this.startImpersonationAction.handle(auth, Uuid.fromString(userId), {ip, userAgent})

        return ImpersonationResource.make(impersonation)

    }


}