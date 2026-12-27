import type { Request } from 'express';

import type {
  PhoneNumberNormalizerInterface,
} from '@/auth/domain/contracts/phone-number-normalizer.interface';

const UNKNOWN_CLIENT_TRACKER = 'unknown-client';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}


export function createPhoneTracker(
  normalizer: PhoneNumberNormalizerInterface,
): (req: Request) => string {
  return (req) => {
    const body: unknown = req.body;
    const clientIp = req.ip ?? UNKNOWN_CLIENT_TRACKER;

    if (!isRecord(body) || typeof body.phone !== 'string') {
      return clientIp;
    }

    return normalizer.normalize(body.phone) ?? clientIp;
  };
}