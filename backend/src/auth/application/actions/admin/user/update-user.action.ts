import { Inject, Injectable } from "@nestjs/common";

import { AdminUpdateUserDto } from "@/auth/application/input/admin/admin-update-user.dto";
import { UserMailService } from "@/auth/application/services/user-mail.service";
import { EmptyUserUpdateException } from "@/auth/domain/exceptions/user/empty-user-update.exception";
import { SelfUpdateForbiddenException } from "@/auth/domain/exceptions/user/self-update-forbidden.exception";
import { SuperAdminUpdateForbiddenException } from "@/auth/domain/exceptions/user/super-admin-update-forbidden.exception";
import { UserEmailAlreadyExistsException } from "@/auth/domain/exceptions/user-email-already-exists.exception";
import { UserNotFoundException } from "@/auth/domain/exceptions/user-not-found.exception";
import { SESSION_REPOSITORY } from "@/auth/domain/repositories/session.repository.interface";
import type { ISessionRepository } from "@/auth/domain/repositories/session.repository.interface";
import { USER_REPOSITORY } from "@/auth/domain/repositories/user.repository.interface";
import type { IUserRepository } from "@/auth/domain/repositories/user.repository.interface";
import { Email } from "@/auth/domain/value-objects/email.vo";
import type { AuthUser } from "@/common/application/auth/auth-user";
import { ILoggerService } from "@/common/application/services/tokens";
import type { LoggerServiceInterface } from "@/common/domain/contracts/logger.service.interface";
import type { Uuid } from "@/common/domain/value-objects/uuid.vo";

@Injectable()
export class UpdateUserAction {
  constructor(
    @Inject(USER_REPOSITORY) private readonly userRepository: IUserRepository,
    @Inject(SESSION_REPOSITORY) private readonly sessionRepository: ISessionRepository,
    private readonly userMailService: UserMailService,
    @Inject(ILoggerService) private readonly logger: LoggerServiceInterface,
  ) {}

  public async handle(actor: AuthUser, userId: Uuid, changes: AdminUpdateUserDto): Promise<void> {
    const hasChanges = [changes.firstName, changes.lastName, changes.email].some(
      (value) => value !== undefined,
    );
    if (!hasChanges) {
      throw new EmptyUserUpdateException();
    }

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

    const newEmail = changes.email === undefined ? undefined : new Email(changes.email);
    if (newEmail) {
      const emailOwner = await this.userRepository.findByEmail(newEmail);

      if (emailOwner && emailOwner.id !== user.id) {
        throw new UserEmailAlreadyExistsException();
      }
    }

    const oldEmail = user.email;
    user.rename(changes.firstName, changes.lastName);
    const emailChanged = newEmail !== undefined && user.changeEmail(newEmail);

    await this.userRepository.save(user);

    if (!emailChanged) {
      return;
    }

    await this.sessionRepository.revokeAllForUser(userId);

    try {
      await this.userMailService.sendEmailChangedNotice(oldEmail, user.firstName ?? "", user.email);
    } catch (error: unknown) {
      this.logger.error(`Email change notice failed for user ${user.id}`, error);
    }
  }
}
