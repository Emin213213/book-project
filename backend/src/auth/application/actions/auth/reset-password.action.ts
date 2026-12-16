import {IUserRepository, USER_REPOSITORY} from "@/auth/domain/repositories/user.repository.interface";
import {ResetPasswordDto} from "@/auth/application/input/reset-password.dto";
import {EntityManager} from "typeorm";
import {Inject, Injectable} from "@nestjs/common";
import {
    PasswordConfirmationMismatchException
} from "@/auth/domain/exceptions/password-confirmation-mismatch-.exception";
import {InjectEntityManager} from "@nestjs/typeorm";
import {HasherService} from "@/common/application/services/hasher.service";
import {TokenHasher} from "@/auth/application/services/token.hasher";
import {ISessionRepository, SESSION_REPOSITORY} from "@/auth/domain/repositories/session.repository.interface";
import {PasswordResetTokenInvalidException} from "@/auth/domain/exceptions/password-reset-token-invalid.exception";
import {Uuid} from "@/common/domain/value-objects/uuid.vo";


@Injectable()
export class ResetPasswordAction {
    constructor(
        @Inject(USER_REPOSITORY)
        private readonly userRepository: IUserRepository,
        @InjectEntityManager() private readonly manager: EntityManager,
        @Inject(SESSION_REPOSITORY) private readonly sessionRepository: ISessionRepository,
        private readonly hasher: HasherService,
        private readonly tokenHasher: TokenHasher,
    ) {}


    public async handle(context: ResetPasswordDto): Promise<void> {
        if (context.password !== context.password_confirmation) {
            throw new PasswordConfirmationMismatchException();
        }

        const user = await this.userRepository.findByResetToken(this.tokenHasher.hash(context.token));

        if (!user) {
            throw new PasswordResetTokenInvalidException();
        }

        user.resetPassword(await this.hasher.hash(context.password));

        await this.manager.save(user);

        await this.sessionRepository.revokeAllForUser(Uuid.fromString(user.id));
    }


}
