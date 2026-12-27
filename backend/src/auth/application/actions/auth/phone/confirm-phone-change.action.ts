import {Inject, Injectable} from "@nestjs/common";
import {Uuid} from "@/common/domain/value-objects/uuid.vo";
import {ConfirmPhoneChangeDto} from "@/auth/application/input/confirm-phone-change.dto";
import {
    PHONE_NUMBER_NORMALIZER,
    type PhoneNumberNormalizerInterface
} from "@/auth/domain/contracts/phone-number-normalizer.interface";
import {InvalidPhoneCodeException} from "@/auth/domain/exceptions/phone/invalid-phone-code.exception";
import {InvalidPhoneNumberException} from "@/auth/domain/exceptions/phone/invalid-phone-number.exception";
import {PhoneCodeExpiredException} from "@/auth/domain/exceptions/phone/phone-code-expired.exception";
import {
    UserPhoneAlreadyExistsException,
} from "@/auth/domain/exceptions/phone/user-phone-already-exists.exception";
import {UserNotFoundException} from "@/auth/domain/exceptions/user-not-found.exception";
import {CACHE_SERVICE, type CacheServiceInterface} from "@/common/domain/contracts/cache.service.interface";
import {phoneChangeCacheKey} from "@/auth/application/services/phone-change-cache-key";
import {IUserRepository, USER_REPOSITORY} from "@/auth/domain/repositories/user.repository.interface";

@Injectable()
export class ConfirmPhoneChangeAction {

    constructor(
        @Inject(PHONE_NUMBER_NORMALIZER)
        private readonly phoneNumberNormalizer: PhoneNumberNormalizerInterface,
        @Inject(CACHE_SERVICE) private readonly cacheService: CacheServiceInterface,
        @Inject(USER_REPOSITORY) private readonly userRepository: IUserRepository,
    ) {}

    public async handle(userId: Uuid, context: ConfirmPhoneChangeDto): Promise<void> {
        const phone = this.phoneNumberNormalizer.normalize(context.phone);

        if (phone === undefined) {
            throw new InvalidPhoneNumberException();
        }

        const cacheKey = phoneChangeCacheKey(userId, phone);

        const code = await this.cacheService.get<string>(cacheKey);

        if (!code) {
            throw new PhoneCodeExpiredException();
        }

        if (code !== context.code) {
            throw new InvalidPhoneCodeException();
        }

        const phoneOwner = await this.userRepository.findByPhone(phone);

        if (phoneOwner !== null && phoneOwner.id !== userId.toString()) {
            throw new UserPhoneAlreadyExistsException();
        }

        const user = await this.userRepository.findById(userId);

        if (user === null) {
            throw new UserNotFoundException();
        }

        user.changePhone(phone);

        await this.userRepository.save(user);

        await this.cacheService.del(cacheKey);
    }
}
