import { IsNotEmpty } from "class-validator";
import type { CountryCode } from "libphonenumber-js";

import { isPhoneNumberInRegions } from "@/auth/application/constraints/is-valid-for-number.decorator";

export const SUPPORTED_PHONE_REGIONS = ['UA', 'PL', 'US', 'GB'] as const satisfies readonly CountryCode[];

export class SendPhoneCodeDto {
  @IsNotEmpty()
  @isPhoneNumberInRegions(SUPPORTED_PHONE_REGIONS)
  public readonly phone: string;
}
