import { ApiProperty } from "@nestjs/swagger";

import type { IssuedImpersonation } from "@/auth/domain/value-objects/issued-impersonation";

/** Токен имперсонации и срок его действия. */
export class ImpersonationResource {
  @ApiProperty({ description: "Sent in the Authorization: Bearer <token> header." })
  public readonly accessToken: string;

  @ApiProperty({
    description: "Impersonation expiration time. It cannot be refreshed.",
    format: "date-time",
    example: "2026-12-25T12:15:00.000Z",
  })
  public readonly expiresAt: string;

  private constructor(issued: IssuedImpersonation) {
    this.accessToken = issued.accessToken;
    this.expiresAt = issued.expiresAt.toISOString();
  }

  /** Формирует HTTP-ответ без внутренних данных сессии. */
  public static make(issued: IssuedImpersonation): ImpersonationResource {
    return new ImpersonationResource(issued);
  }
}
