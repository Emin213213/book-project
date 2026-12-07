import type { AdminUser, UpdateAdminUser } from "@/modules/user/api/adminUserService";

export type ProfileFormValues = {
  readonly firstName: string;
  readonly lastName: string;
  readonly email: string;
};

export function toProfileFormValues(user: AdminUser): ProfileFormValues {
  return {
    firstName: user.firstName ?? "",
    lastName: user.lastName ?? "",
    email: user.email,
  };
}


export function normalizeProfileForm(values: ProfileFormValues): ProfileFormValues {
  return {
    firstName: values.firstName.trim(),
    lastName: values.lastName.trim(),
    email: values.email.trim().toLowerCase(),
  };
}


export function collectProfileChanges(user: AdminUser, values: ProfileFormValues): UpdateAdminUser {
  const initial = toProfileFormValues(user);
  const next = normalizeProfileForm(values);

  return {
    ...(next.firstName !== initial.firstName ? { firstName: next.firstName } : {}),
    ...(next.lastName !== initial.lastName ? { lastName: next.lastName } : {}),
    ...(next.email !== initial.email ? { email: next.email } : {}),
  };
}
