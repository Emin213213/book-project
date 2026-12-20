import { Inject, Injectable } from "@nestjs/common";

import { SendPhoneCodeDto } from "@/auth/application/input/send-phone-code.dto";
import { PhoneCodeGenerator } from "@/auth/application/services/phone-code.generator";
import {
  PHONE_NUMBER_NORMALIZER,
  type PhoneNumberNormalizerInterface,
} from "@/auth/domain/contracts/phone-number-normalizer.interface";
import { SMS_SENDER, type SmsSenderInterface } from "@/auth/domain/contracts/sms-sender.interface";
import { InvalidPhoneNumberException } from "@/auth/domain/exceptions/phone/invalid-phone-number.exception";
import {
  CACHE_SERVICE,
  type CacheServiceInterface,
} from "@/common/domain/contracts/cache.service.interface";

const PHONE_CODE_TTL_MS = 60_000;

@Injectable()
export class
SendPhoneCodeAction {
  constructor(
    @Inject(PHONE_NUMBER_NORMALIZER)
    private readonly phoneNumberNormalizer: PhoneNumberNormalizerInterface,
    private readonly phoneCodeGenerator: PhoneCodeGenerator,
    @Inject(SMS_SENDER) private readonly smsSender: SmsSenderInterface,
    @Inject(CACHE_SERVICE) private readonly cacheService: CacheServiceInterface,
  ) {}

  public async handle(context: SendPhoneCodeDto): Promise<void> {
    const phone = this.phoneNumberNormalizer.normalize(context.phone);

    if (phone === undefined) {                                                   
      throw new InvalidPhoneNumberException();
    }

    const code = this.phoneCodeGenerator.generate();

    await this.smsSender.sendSms(phone, code);

    await this.cacheService.set<string>(phone, code, PHONE_CODE_TTL_MS);
  }
}
