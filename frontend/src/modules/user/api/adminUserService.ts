import { API_CLIENT } from "@/shared/api/apiClient";

export type AdminUser = {
  readonly id: string;
  readonly firstName: string | null;
  readonly lastName: string | null;
  readonly email: string;
  readonly roles: readonly {
    readonly id: string;
    readonly name: string;
    readonly slug: string;
  }[];
  readonly createdAt: string;
};

export type CreateAdminUser = {
  readonly firstName: string;
  readonly lastName: string;
  readonly email: string;
  readonly password: string;
};

export type AdminUsersPage = {
  readonly data: readonly AdminUser[];
  readonly meta: {
    readonly current_page: number;
    readonly last_page: number;
    readonly per_page: number;
    readonly total: number;
  };
};

export type AdminUsersSearch = {
  readonly emailSearch: string;
  readonly roleSlugs: readonly string[];
};

export type UpdateAdminUser = {
  readonly firstName?: string;
  readonly lastName?: string;
  readonly email?: string;
};


const USERS_PER_PAGE = 15;

type AdminUsersFilters = {
  readonly email?: string;
  readonly emailSearch?: string;
  readonly roleSlugs?: string | readonly string[];
  readonly withRole?: "true";
};

async function fetchAdminUsers(
  page: number,
  signal?: AbortSignal,
  filters?: AdminUsersFilters,
): Promise<AdminUsersPage> {
  const response = await API_CLIENT.get<AdminUsersPage>("/admin/users", {
    params: { page, per_page: USERS_PER_PAGE, ...filters },
    paramsSerializer: { indexes: null },
    signal,
  });

  return response.data;
}

export async function getAdminUsers(
  page: number,
  signal?: AbortSignal,
  roleSlug?: string,
): Promise<AdminUsersPage> {
  return fetchAdminUsers(page, signal, { roleSlugs: roleSlug });
}

export async function searchAdminUsers(
  page: number,
  search: AdminUsersSearch,
  signal?: AbortSignal,
): Promise<AdminUsersPage> {
  return fetchAdminUsers(page, signal, {
    emailSearch: search.emailSearch || undefined,
    roleSlugs: search.roleSlugs.length > 0 ? search.roleSlugs : undefined,
  });
}

export async function findAdminUserByEmail(
  email: string,
  signal?: AbortSignal,
): Promise<AdminUser | undefined> {
  const response = await fetchAdminUsers(1, signal, { email });

  return response.data[0];
}



export async function createAdminUser(user: CreateAdminUser): Promise<void> {
  await API_CLIENT.post("/admin/users", user);
}



export async function updateAdminUser(userId: string, changes: UpdateAdminUser): Promise<void> {
  await API_CLIENT.patch(`/admin/users/${userId}`, changes);
}

export async function assignAdminUserRole(userId: string, roleId: string): Promise<void> {
  await API_CLIENT.put(
    `/admin/users/${userId}/roles/${roleId}`,
  );
}

export async function removeAdminUserRole(userId: string, roleId: string): Promise<void> {
  await API_CLIENT.delete(`/admin/users/${userId}/roles/${roleId}`);
}

export async function startImpersonation(userId: string): Promise<string> {
  const response = await API_CLIENT.post<{ readonly accessToken: string }>(
    `/admin/users/${userId}/impersonation`,
  );

  return response.data.accessToken;
}

export async function deleteAdminUser(userId: string): Promise<void> {
  await API_CLIENT.delete(`/admin/users/${userId}`);
}
