export const PHONE_NUMBER_NORMALIZER = Symbol("PHONE_NUMBER_NORMALIZER");


export interface PhoneNumberNormalizerInterface {

  normalize(rawPhone: string): string | undefined;
}
