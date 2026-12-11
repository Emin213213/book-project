import type { AdminUser } from "@/modules/user/api/adminUserService";

const SUPER_ADMIN_SLUG = "super-admin";

type EditRestrictionInput = {
  readonly user: AdminUser;
  readonly currentUserId: string | undefined;
  readonly canUpdateUsers: boolean;
};


export function getEditRestriction({
  user,
  currentUserId,
  canUpdateUsers,
}: EditRestrictionInput): string | undefined {
  if (!canUpdateUsers) {
    return "У вас немає права змінювати користувачів.";
  }

  if (user.id === currentUserId) {
    return "Власний акаунт не можна змінювати через адмінку.";
  }

  if (user.roles.some((role) => role.slug === SUPER_ADMIN_SLUG)) {
    return "Super Admin захищений від змін.";
  }

  return undefined;
}
