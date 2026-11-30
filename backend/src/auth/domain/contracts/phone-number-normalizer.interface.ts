export const PHONE_NUMBER_NORMALIZER = Symbol("PHONE_NUMBER_NORMALIZER");

/** Приводит номер телефона к единому формату E.164. */
export interface PhoneNumberNormalizerInterface {
  /**
   * @param rawPhone номер в том виде, в котором его ввёл пользователь
   * @returns номер в формате E.164 или `undefined`, если номер невалиден
   */
  normalize(rawPhone: string): string | undefined;
}
