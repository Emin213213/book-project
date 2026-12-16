import {Inject, Injectable} from "@nestjs/common";
import {IUserRepository, USER_REPOSITORY} from "@/auth/domain/repositories/user.repository.interface";
import {UnnauthorizedResetPasswordDto} from "@/auth/application/input/unnauthorized-reset-password.dto";
import {UserNotFoundException} from "@/auth/domain/exceptions/user-not-found.exception";
import {InjectEntityManager} from "@nestjs/typeorm";
import {EntityManager} from "typeorm";
import {TokenHasher} from "@/auth/application/services/token.hasher";

@Injectable()
export class UnnauthorizedResetAction {

    constructor(
        @Inject(USER_REPOSITORY) private readonly userRepository: IUserRepository,
        @InjectEntityManager() private readonly manager: EntityManager,
        private readonly tokenHasher: TokenHasher,
    ) {}


    public async handle(context: UnnauthorizedResetPasswordDto): Promise<void> {
        const user = await this.userRepository.findByResetToken(
            this.tokenHasher.hash(context.token),
        );

        if (!user) {
            throw new UserNotFoundException();
        }

        user.cancelPasswordReset();

        await this.manager.save(user);
    }

}
