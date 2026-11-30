import { Injectable } from "@nestjs/common";
import { parsePhoneNumberFromString } from "libphonenumber-js/max";

import { AuthConfigReader } from "@/auth/application/services/auth-config.reader";
import type { PhoneNumberNormalizerInterface } from "@/auth/domain/contracts/phone-number-normalizer.interface";

@Injectable()
export class LibPhoneNumberNormalizer implements PhoneNumberNormalizerInterface {
  constructor(private readonly authConfigReader: AuthConfigReader) {}

  public normalize(rawPhone: string): string | undefined {
    const regions = this.authConfigReader.getPhoneRegions();

    for (const region of regions) {
      const parsed = parsePhoneNumberFromString(rawPhone, region);

      if (parsed?.isValid() && parsed.country === region) {
        return parsed.number;
      }
    }

    return undefined;
  }
}
