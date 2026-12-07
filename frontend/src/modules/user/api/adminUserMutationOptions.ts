import type { MutationFunctionContext, UseMutationOptions } from "@tanstack/react-query";

import {
  assignAdminUserRole,
  removeAdminUserRole,
  updateAdminUser,
} from "./adminUserService";
import type { AdminUser, UpdateAdminUser } from "./adminUserService";

export type AdminUserRole = AdminUser["roles"][number];

export type ToggleUserRoleInput = {
  readonly role: AdminUserRole;
  readonly checked: boolean;
};

type UpdateUserOptions = {
  readonly userId: string;
  readonly onSaved: (changes: UpdateAdminUser) => void;
};

type ToggleUserRoleOptions = {
  readonly userId: string;
  readonly onToggled: (input: ToggleUserRoleInput) => void;
};


export function getUpdateUserMutationOptions({
  userId,
  onSaved,
}: UpdateUserOptions): UseMutationOptions<void, Error, UpdateAdminUser> {
  async function handleSuccess(
    _response: void,
    changes: UpdateAdminUser,
    _result: unknown,
    context: MutationFunctionContext,
  ): Promise<void> {
    onSaved(changes);
    await context.client.invalidateQueries({ queryKey: ["admin-users"] });
  }

  function sendUpdate(changes: UpdateAdminUser): Promise<void> {
    return updateAdminUser(userId, changes);
  }

  return { mutationFn: sendUpdate, onSuccess: handleSuccess };
}

/**
 * Настраивает назначение или снятие роли и сброс кешей, где видны роли пользователей.
 * Список менеджеров заказов (`order-managers`) тоже зависит от ролей.
 */
export function getToggleUserRoleMutationOptions({
  userId,
  onToggled,
}: ToggleUserRoleOptions): UseMutationOptions<void, Error, ToggleUserRoleInput> {
  async function handleSuccess(
    _response: void,
    input: ToggleUserRoleInput,
    _result: unknown,
    context: MutationFunctionContext,
  ): Promise<void> {
    onToggled(input);
    await Promise.all([
      context.client.invalidateQueries({ queryKey: ["admin-users"] }),
      context.client.invalidateQueries({ queryKey: ["order-managers"] }),
    ]);
  }

  function sendToggle({ role, checked }: ToggleUserRoleInput): Promise<void> {
    return checked
      ? assignAdminUserRole(userId, role.id)
      : removeAdminUserRole(userId, role.id);
  }

  return { mutationFn: sendToggle, onSuccess: handleSuccess };
}
