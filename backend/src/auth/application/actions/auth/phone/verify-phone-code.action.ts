import {IUserRepository, USER_REPOSITORY} from "@/auth/domain/repositories/user.repository.interface";
import {Inject, Injectable} from "@nestjs/common";
import {SessionIssuer} from "@/auth/application/services/session/session-issuer.service";
import {VerifyPhoneCodeDto} from "@/auth/application/input/verify-phone-code.dto";
import {RequestContext} from "@/auth/application/input/request-context";
import {CACHE_SERVICE, type CacheServiceInterface} from "@/common/domain/contracts/cache.service.interface";
import {
    PHONE_NUMBER_NORMALIZER,
    type PhoneNumberNormalizerInterface,
} from "@/auth/domain/contracts/phone-number-normalizer.interface";
import {InvalidPhoneNumberException} from "@/auth/domain/exceptions/phone/invalid-phone-number.exception";
import {PhoneCodeExpiredException} from "@/auth/domain/exceptions/phone/phone-code-expired.exception";
import {InvalidPhoneCodeException} from "@/auth/domain/exceptions/phone/invalid-phone-code.exception";
import {UserNotFoundException} from "@/auth/domain/exceptions/user-not-found.exception";


@Injectable()
export  class VerifyPhoneCodeAction {
    constructor(
        @Inject(USER_REPOSITORY) private readonly userRepository: IUserRepository,
        @Inject(CACHE_SERVICE) private readonly cacheService: CacheServiceInterface,
        @Inject() private readonly sessionIssuer: SessionIssuer,
        @Inject(PHONE_NUMBER_NORMALIZER)
        private readonly phoneNumberNormalizer: PhoneNumberNormalizerInterface,
    ) {}

    public async  handle(context:VerifyPhoneCodeDto ,requestContext: RequestContext) {

        const phone = this.phoneNumberNormalizer.normalize(context.phone);

        if (phone === undefined) {
            throw new InvalidPhoneNumberException();
        }

        const code = await this.cacheService.get<string>(phone);

        if (!code) {
            throw new PhoneCodeExpiredException();
        }

        if (code !== context.code) {
            throw new InvalidPhoneCodeException();
        }

        const user = await  this.userRepository.findByPhone(phone)

        if (!user) {
            throw new UserNotFoundException()
        }

        user.registerSuccessfulLogin(requestContext.ip)


        const issuedToken =  await  this.sessionIssuer.issue(user,requestContext,context.rememberMe)

        await this.userRepository.save(user)

        await this.cacheService.del(phone)

        return {
            user,
            accessToken: issuedToken.accessToken,
            refreshToken: issuedToken.refreshToken,
            expiresAt: issuedToken.expiresAt,
        };



    }



}