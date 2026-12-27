import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { UseMutationResult } from "@tanstack/react-query";

import { useUserStore } from "../model/useUserStore";
import type { User } from "../model/user.types";
import { startImpersonation } from "./adminUserService";
import type { AdminUser } from "./adminUserService";

function toUser(target: AdminUser): User {
  return {
    id: target.id,
    name: [target.firstName, target.lastName].filter(Boolean).join(" ") || target.email,
    email: target.email,
    phone: "",
    avatar: null,
    createdAt: target.createdAt,
  };
}

export function useStartImpersonationMutation(): UseMutationResult<string, Error, AdminUser> {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (target: AdminUser) => startImpersonation(target.id),
    onSuccess: (accessToken, target) => {
      const store = useUserStore.getState();
      store.startImpersonation({ accessToken, user: toUser(target) });
      queryClient.clear();
      store.refreshUser().catch(() => undefined);
    },
  });
}
