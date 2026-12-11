import { registerAs } from '@nestjs/config';
import process from 'node:process';

import { InvalidConfigurationException } from '@/common/infrastructure/config/exceptions/invalid-configuration.exception';
import { isSupportedCountry, type CountryCode } from "libphonenumber-js";

const DEFAULT_ACCESS_TOKEN_TTL_MS = 1_800_000;
const DEFAULT_REFRESH_TOKEN_TTL_MS = 86_400_000;
const DEFAULT_REMEMBER_ME_REFRESH_TOKEN_TTL_MS = 2_592_000_000;
const DEFAULT_ADMIN_REFRESH_TOKEN_TTL_MS = 28_800_000;

const DEFAULT_PHONE_REGIONS = ['UA', 'PL', 'US', 'GB'] as const satisfies readonly CountryCode[];

function readTokenTtl(environmentKey: string, defaultTtlMs: number): number {
  const ttlMs = Number(process.env[environmentKey] ?? defaultTtlMs);

  if (!Number.isSafeInteger(ttlMs) || ttlMs <= 0) {
    throw new InvalidConfigurationException(
      environmentKey,
      'must be a positive safe integer',
    );
  }

  return ttlMs;
}

function readPhoneRegions(
  environmentKey: string,
  defaultRegions: readonly CountryCode[],
): readonly CountryCode[] {
  const rawRegions = process.env[environmentKey];

  if (!rawRegions) {
    return defaultRegions;
  }

  return rawRegions.split(",").map((rawRegion) => {
    const region = rawRegion.trim().toUpperCase();

    if (!isSupportedCountry(region)) {
      throw new InvalidConfigurationException(environmentKey, `unknown region "${region}"`);
    }

    return region;
  });
}

/**
 * Все настройки модуля auth: TTL токенов, Google OAuth, Twilio.
 * Читаются только через AuthConfigReader.
 */
export const authConfig = registerAs('auth', () => ({
  token: {
    expiresIn: readTokenTtl('AUTH_ACCESS_TOKEN_TTL_MS', DEFAULT_ACCESS_TOKEN_TTL_MS),
    refreshExpiresIn: readTokenTtl('AUTH_REFRESH_TOKEN_TTL_MS', DEFAULT_REFRESH_TOKEN_TTL_MS),
    rememberMeRefreshExpiresIn: readTokenTtl(
      'AUTH_REMEMBER_ME_REFRESH_TOKEN_TTL_MS',
      DEFAULT_REMEMBER_ME_REFRESH_TOKEN_TTL_MS,
    ),
    adminRefreshExpiresIn: readTokenTtl(
      'AUTH_ADMIN_REFRESH_TOKEN_TTL_MS',
      DEFAULT_ADMIN_REFRESH_TOKEN_TTL_MS,
    ),
  },
  google: {
    clientId: process.env.GOOGLE_AUTH_CLIENT_ID ?? '',
    secret: process.env.GOOGLE_AUTH_CLIENT_SECRET ?? '',
    callbackUrl: process.env.GOOGLE_AUTH_REDIRECT_URI ?? '',
  },
  twilio: {
    accountSid: process.env.TWILIO_ACCOUNT_SID ?? '',
    authToken: process.env.TWILIO_AUTH_TOKEN ?? '',
    phoneNumber: process.env.TWILIO_PHONE_NUMBER ?? '',
  },
  phone: {
    regions: readPhoneRegions('AUTH_PHONE_REGIONS', DEFAULT_PHONE_REGIONS),
  },
}));
