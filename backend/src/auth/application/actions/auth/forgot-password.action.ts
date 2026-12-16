import {ForgotPasswordDto} from "@/auth/application/input/forgot-password.dto";
import {Inject, Injectable} from "@nestjs/common";
import {IUserRepository, USER_REPOSITORY} from "@/auth/domain/repositories/user.repository.interface";
import {UserNotFoundException} from "@/auth/domain/exceptions/user-not-found.exception";
import {UserMailService} from "@/auth/application/services/user-mail.service";
import {FrontendLinkBuilder} from "@/auth/application/services/frontend-link-builder";
import {InjectEntityManager} from "@nestjs/typeorm";
import {EntityManager} from "typeorm";
import {
    UserAlreadyRequestedPasswordResetException
} from "@/auth/domain/exceptions/user-already-requested-password-reset-exception";
import {TokenHasher} from "@/auth/application/services/token.hasher";

@Injectable()
export class ForgotPasswordAction {
    constructor(
        @Inject(USER_REPOSITORY)
        private readonly userRepository: IUserRepository,
        @Inject() private readonly mailerService: UserMailService,
        @Inject() private readonly frontEndLinkBuilder: FrontendLinkBuilder,
        @InjectEntityManager() private readonly manager: EntityManager,
        @Inject() private readonly tokenHasher: TokenHasher,
    ) {
    }

    async handle(context: ForgotPasswordDto): Promise<void> {
        const user = await this.userRepository.findByEmail(context.email);

        if (!user) {
            throw new UserNotFoundException();
        }

        if (user.hasActivePasswordResetToken()) {
            throw new UserAlreadyRequestedPasswordResetException();
        }


        const resetToken = this.tokenHasher.generate();
        user.setPasswordResetToken(this.tokenHasher.hash(resetToken));

        await this.manager.save(user);

        const link = this.frontEndLinkBuilder.buildResetPasswordLink(resetToken);
        const reportLink = this.frontEndLinkBuilder.resetPassword(resetToken);
        await this.mailerService.sendPasswordReset(user.email, resetToken, link, reportLink);
    }
}
