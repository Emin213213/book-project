import { ApiProperty } from "@nestjs/swagger";

import type { User } from "@/auth/domain/entities/user.entity";
import { UserResource } from "@/auth/infrastructure/http/customer/resources/user.resource";

/** Ответ авторизации с парой токенов и профилем пользователя. */
export class AuthResource {
  @ApiProperty({ description: "Sent in the Authorization: Bearer <token> header." })
  public readonly accessToken: string;

  @ApiProperty({ description: "Used to obtain a new token pair." })
  public readonly refreshToken: string;

  @ApiProperty({
    description: "Access token expiration time.",
    format: "date-time",
    example: "2026-12-13T12:30:00.000Z",
  })
  public readonly expiresAt: string;

  @ApiProperty({ type: UserResource })
  public readonly user: UserResource;

  constructor(accessToken: string, refreshToken: string, expiresAt: string, user: UserResource) {
    this.accessToken = accessToken;
    this.refreshToken = refreshToken;
    this.expiresAt = expiresAt;
    this.user = user;
  }

  /** Формирует ответ авторизации из результата выдачи токенов. */
  static make(
    user: User,
    tokens: { readonly accessToken: string; readonly refreshToken: string; readonly expiresAt: Date },
  ): AuthResource {
    return new AuthResource(
      tokens.accessToken,
      tokens.refreshToken,
      tokens.expiresAt.toISOString(),
      UserResource.make(user),
    );
  }
}
