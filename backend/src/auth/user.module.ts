import { RefreshSessionAction } from "./application/actions/session/refresh-session.action";
import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { TypeOrmModule } from "@nestjs/typeorm";

import { CreateUserAction } from "./application/actions/auth/create-user.action";
import { DeleteUserAction } from "./application/actions/admin/user/delete-user.action";
import { FindAllUsersAction } from "./application/actions/admin/user/find-all-users.action";
import { UpdateUserAction } from "./application/actions/admin/user/update-user.action";
import { TokenHasher } from "./application/services/token.hasher";
import { UserMailService } from "./application/services/user-mail.service";
import { Permission } from "./domain/entities/permission.entity";
import { Role } from "./domain/entities/role.entity";
import { Session } from "./domain/entities/session.entity";
import { User } from "./domain/entities/user.entity";
import { PERMISSION_REPOSITORY } from "./domain/repositories/permission.repository.interface";
import { ROLE_REPOSITORY } from "./domain/repositories/role.repository.interface";
import { SESSION_REPOSITORY } from "./domain/repositories/session.repository.interface";
import { USER_REPOSITORY } from "./domain/repositories/user.repository.interface";
import { PermissionRepository } from "./infrastructure/repository/permission.repository";
import { RoleRepository } from "./infrastructure/repository/role.repository";
import { SessionRepository } from "./infrastructure/repository/session.repository";
import { UserRepository } from "./infrastructure/repository/user.repository";
import { HasherService } from "@/common/application/services/hasher.service";
import { FindAllPermissionAction } from "@/auth/application/actions/admin/permission/find-all-permission.action";
import { CreateRoleAction } from "@/auth/application/actions/admin/role/create-role.action";
import { DeleteRoleAction } from "@/auth/application/actions/admin/role/delete-role.action";
import { GetByIdAction } from "@/auth/application/actions/admin/role/get-by-id.action";
import { FindAllRoleAction } from "@/auth/application/actions/admin/role/find-all-role.action";
import { AssignUserRoleAction } from "@/auth/application/actions/admin/user/assign-user-role.action";
import { RemoveUserRoleAction } from "@/auth/application/actions/admin/user/remove-user-role.action";
import { UpdateRoleAction } from "@/auth/application/actions/admin/role/update-role.action";
import { ConfirmOauthAction } from "@/auth/application/actions/auth/confirm-oauth.action";
import { ForgotPasswordAction } from "@/auth/application/actions/auth/forgot-password.action";
import { LoginByMailAction } from "@/auth/application/actions/auth/login-by-mail.action";
import { LogoutUserAction } from "@/auth/application/actions/auth/logout-user.action";
import { ResetPasswordAction } from "@/auth/application/actions/auth/reset-password.action";
import { UnnauthorizedResetAction } from "@/auth/application/actions/auth/unnauthorized-reset.action";
import { VerifycationEmailAction } from "@/auth/application/actions/auth/verifycation-email.action";
import { AuthConfigReader } from "@/auth/application/services/auth-config.reader";
import { FrontendLinkBuilder } from "@/auth/application/services/frontend-link-builder";
import { GithubOauthProvider } from "@/auth/application/services/github-oauth.provider";
import { GoogleOauthProvider } from "@/auth/application/services/google-oauth.provider";
import { LinkedinOauthProvider } from "@/auth/application/services/linkedin-oauth.provider";
import { OauthRegisterProvider } from "@/auth/application/services/oauth-register.provider";
import { RefreshSessionService } from "@/auth/application/services/session/refresh-session.service";
import { SessionIssuer } from "@/auth/application/services/session/session-issuer.service";
import { authConfig } from "@/auth/infrastructure/config/auth.config";
import { AdminUserController } from "@/auth/infrastructure/http/admin/admin-user.controller";
import { PermissionController } from "@/auth/infrastructure/http/admin/permission.controller";
import { RoleController } from "@/auth/infrastructure/http/admin/role.controller";
import { CurrentAccessController } from "./infrastructure/http/customer/current-access.controller";
import { AuthController } from "@/auth/infrastructure/http/customer/auth.controller";
import { AuthGuard } from "@/auth/infrastructure/http/guards/auth.guard";
import { PermissionGuard } from "@/auth/infrastructure/http/guards/permission.guard";
import { PermissionService } from "@/auth/application/services/permission.service";
import { SendPhoneCodeAction } from "@/auth/application/actions/auth/send-phone-code.action";
import { VerifyPhoneCodeAction } from "@/auth/application/actions/auth/verify-phone-code.action";
import { PhoneCodeGenerator } from "@/auth/application/services/phone-code.generator";
import { PHONE_NUMBER_NORMALIZER } from "@/auth/domain/contracts/phone-number-normalizer.interface";
import { SMS_SENDER } from "@/auth/domain/contracts/sms-sender.interface";
import { LibPhoneNumberNormalizer } from "@/auth/infrastructure/service/lib-phone-number.normalizer";
import { TwilioService } from "@/auth/infrastructure/service/twilio.service";

@Module({
  imports: [
    TypeOrmModule.forFeature([User, Session, Role, Permission]),
    ConfigModule.forFeature(authConfig),
  ],
  exports: [AuthGuard, PermissionGuard, TokenHasher, SESSION_REPOSITORY],
  controllers: [
    CurrentAccessController,
    AuthController,
    RoleController,
    PermissionController,
    AdminUserController,
  ],
  providers: [
    AuthConfigReader,
    SessionIssuer,
    RefreshSessionService,
    RefreshSessionAction,
    UserMailService,
    HasherService,
    TokenHasher,
    FindAllUsersAction,
    AssignUserRoleAction,
    RemoveUserRoleAction,
    CreateUserAction,
    UpdateUserAction,
    DeleteUserAction,
    LoginByMailAction,
    LogoutUserAction,
    ForgotPasswordAction,
    FrontendLinkBuilder,
    ResetPasswordAction,
    VerifycationEmailAction,
    OauthRegisterProvider,
    GoogleOauthProvider,
    GithubOauthProvider,
    LinkedinOauthProvider,
    ConfirmOauthAction,
    UnnauthorizedResetAction,
    CreateRoleAction,
    FindAllRoleAction,
    GetByIdAction,
    DeleteRoleAction,
    UpdateRoleAction,
    AuthGuard,
    FindAllPermissionAction,
    PermissionGuard,
    PermissionService,
    SendPhoneCodeAction,
    VerifyPhoneCodeAction,
    PhoneCodeGenerator,

    {
      provide: USER_REPOSITORY,
      useClass: UserRepository,
    },
    {
      provide: SESSION_REPOSITORY,
      useClass: SessionRepository,
    },
    {
      provide: ROLE_REPOSITORY,
      useClass: RoleRepository,
    },
    {
      provide: PERMISSION_REPOSITORY,
      useClass: PermissionRepository,
    },
    {
      provide: SMS_SENDER,
      useClass: TwilioService,
    },
    {
      provide: PHONE_NUMBER_NORMALIZER,
      useClass: LibPhoneNumberNormalizer,
    },
  ],
})
export class UserModule {}
