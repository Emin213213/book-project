import {Inject, Injectable} from "@nestjs/common";
import {
    PHONE_NUMBER_NORMALIZER,
    type PhoneNumberNormalizerInterface
} from "@/auth/domain/contracts/phone-number-normalizer.interface";
import {SMS_SENDER, type SmsSenderInterface} from "@/auth/domain/contracts/sms-sender.interface";
import {CACHE_SERVICE, type CacheServiceInterface} from "@/common/domain/contracts/cache.service.interface";
import {InvalidPhoneNumberException} from "@/auth/domain/exceptions/phone/invalid-phone-number.exception";
import {Uuid} from "@/common/domain/value-objects/uuid.vo";
import {PhoneCodeGenerator} from "@/auth/application/services/phone-code.generator";
import {phoneChangeCacheKey} from "@/auth/application/services/phone-change-cache-key";
import {RequestPhoneChangeDto} from "@/auth/application/input/request-phone-change.dto";


const PHONE_CODE_TTL_MS = 60_000;

@Injectable()
export class RequestPhoneChangeAction {

    constructor(
        @Inject(PHONE_NUMBER_NORMALIZER) private readonly phoneNumberNormalizer: PhoneNumberNormalizerInterface,
        @Inject(SMS_SENDER) private readonly smsSender: SmsSenderInterface,
        @Inject(CACHE_SERVICE) private readonly cacheService: CacheServiceInterface,
        private readonly phoneCodeGenerator: PhoneCodeGenerator,
    ) {
    }

    public async handle(userId: Uuid, context: RequestPhoneChangeDto): Promise<void> {

        const phone = this.phoneNumberNormalizer.normalize(context.phone);

        if (phone === undefined) {
            throw new InvalidPhoneNumberException();
        }

        const code = this.phoneCodeGenerator.generate();


        const cacheKey = phoneChangeCacheKey(userId, phone);

        await this.cacheService.set<string>(cacheKey, code, PHONE_CODE_TTL_MS);


        await this.smsSender.sendSms(phone, code);


    }

}