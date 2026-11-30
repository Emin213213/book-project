import { BadRequestException, Inject, Injectable, NotFoundException } from "@nestjs/common";

import { USER_REPOSITORY } from "@/auth/domain/repositories/user.repository.interface";
import type { IUserRepository, UserNameUpdate } from "@/auth/domain/repositories/user.repository.interface";
import type { Uuid } from "@/common/domain/value-objects/uuid.vo";
import { UserNotFoundException } from "@/auth/domain/exceptions/user-not-found.exception";

/** Обновляет переданные поля имени пользователя. */
@Injectable()
export class UpdateUserAction {
  constructor(@Inject(USER_REPOSITORY) private readonly userRepository: IUserRepository) {}

  public async handle(userId: Uuid, name: UserNameUpdate): Promise<void> {
    const firstName = name.firstName?.trim();
    const lastName = name.lastName?.trim();

    if ((firstName === undefined && lastName === undefined) || firstName === "" || lastName === "") {
      throw new BadRequestException("Provide at least one name field with a non-blank value");
    }

    const updated = await this.userRepository.updateName(userId, { firstName, lastName });
    if (!updated) {
      throw new UserNotFoundException();
    }
  }
}
