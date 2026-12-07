import {VerifyEmailDto} from "@/auth/application/input/verify-email.dto";
import {Inject, Injectable} from "@nestjs/common";
import {IUserRepository, USER_REPOSITORY} from "@/auth/domain/repositories/user.repository.interface";
import {VerificationEmailTokenException} from "@/auth/domain/exceptions/verification_email_token.exception";
import {InjectEntityManager} from "@nestjs/typeorm";
import {EntityManager} from "typeorm";
import {TokenHasher} from "@/auth/application/services/token.hasher";

@Injectable()
export class VerifycationEmailAction {


    constructor(
        @Inject(USER_REPOSITORY)
        private readonly userRepository: IUserRepository,
        @InjectEntityManager() private readonly manager: EntityManager,
        private readonly tokenHasher: TokenHasher,
    ) {
    }


    public async handle(context: VerifyEmailDto) {
        const user = await this.userRepository.findVerificationToken(
            this.tokenHasher.hash(context.token),
        );

        if (!user) {
            throw new VerificationEmailTokenException();
        }
        user.markEmailVerified();

        await this.manager.save(user);
    }
}
