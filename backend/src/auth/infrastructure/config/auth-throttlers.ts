/**
 * Имена throttler'ов модуля auth. Нужны маршрутам для `@SkipThrottle` / `@Throttle`.
 */
export const AUTH_THROTTLERS = {
  phoneCode: 'phone-code',
  phoneCodeSend: 'phone-code-send',
  phoneCodeCooldown: 'phone-code-cooldown',
} as const;
