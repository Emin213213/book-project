import type { Uuid } from "@/common/domain/value-objects/uuid.vo";


export function phoneChangeCacheKey(userId: Uuid, phone: string): string {
  return `phone-change:${userId.toString()}:${phone}`;
}
