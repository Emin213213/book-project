import {Inject, Injectable} from '@nestjs/common';
import {DataSource} from 'typeorm';
import {USER_REPOSITORY} from '../../../domain/repositories/user.repository.interface';
import type {IUserRepository} from '../../../domain/repositories/user.repository.interface';
import {CreateUserDto} from '../../input/create-user.dto';
import {User} from '../../../domain/entities/user.entity';
import {UserEmailAlreadyExistsException} from '../../../domain/exceptions/user-email-already-exists.exception';
import {UserMailService} from '../../services/user-mail.service';
import {HasherService} from '@/common/application/services/hasher.service';
import {Uuid} from "@/common/domain/value-objects/uuid.vo";
import {FrontendLinkBuilder} from "@/auth/application/services/frontend-link-builder";
import {TokenHasher} from "@/auth/application/services/token.hasher";

@Injectable()
export class CreateUserAction {

    constructor(
        @Inject(USER_REPOSITORY)
        private readonly userRepository: IUserRepository,
        private readonly userMailService: UserMailService,
        private readonly hasher: HasherService,
        private readonly dataSource: DataSource,
        @Inject() private readonly frontEndLinkBuilder: FrontendLinkBuilder,
        @Inject() private readonly tokenHasher: TokenHasher,
    ) {
    }

    public async handle(context: CreateUserDto): Promise<void> {

        const verificationToken = this.tokenHasher.generate();

        const user = await this.dataSource.transaction(async (entityManager) => {

            const existing = await this.userRepository.findByEmail(context.email)

            if (existing) {
                throw new UserEmailAlreadyExistsException()
            }


            const newUser = User.createUserByEmail(
                context.email,
                await this.hasher.hash(context.password),
                context.firstName,
                context.lastName,
                [],
                Uuid.generate()

            )
            newUser.setEmailVerificationToken(this.tokenHasher.hash(verificationToken));

            await entityManager.save(newUser);

            return newUser;

        });

        const link = this.frontEndLinkBuilder.buildVerifyEmailLink(verificationToken);
        await this.userMailService.sendWelcome(user.email.value, context.firstName, link);


    }
}
