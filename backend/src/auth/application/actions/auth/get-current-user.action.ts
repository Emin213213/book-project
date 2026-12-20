import { Inject, Injectable } from "@nestjs/common";

import type { User } from "@/auth/domain/entities/user.entity";
import { UserNotFoundException } from "@/auth/domain/exceptions/user-not-found.exception";
import { type IUserRepository, USER_REPOSITORY } from "@/auth/domain/repositories/user.repository.interface";
import type { Uuid } from "@/common/domain/value-objects/uuid.vo";

/** Возвращает актуальный профиль пользователя текущей сессии. */
@Injectable()
export class GetCurrentUserAction {
  constructor(@Inject(USER_REPOSITORY) private readonly userRepository: IUserRepository) {}

  public async handle(userId: Uuid): Promise<User> {
    const user = await this.userRepository.findById(userId);

    if (user === null) {
      throw new UserNotFoundException();
    }

    return user;
  }
}
