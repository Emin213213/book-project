import type { ReactElement } from "react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";

import { ACCESS_PERMISSION, useAccess } from "@/modules/access";
import { useUserStore } from "@/modules/user";
import type { AdminUser } from "@/modules/user/api/adminUserService";
import { useStartImpersonationMutation } from "@/modules/user/api/useStartImpersonationMutation";
import { getImpersonationErrorMessage } from "@/modules/user/lib/getImpersonationErrorMessage";

import styles from "./UserDetailPage.module.css";

const SUPER_ADMIN_SLUG = "super-admin";
const CUSTOMER_SLUG = "customer";

type ImpersonateButtonProps = {
  readonly user: AdminUser;
};

export default function ImpersonateButton({ user }: ImpersonateButtonProps): ReactElement {
  const navigate = useNavigate();
  const { canAccess } = useAccess();
  const currentUserId = useUserStore((state) => state.user?.id);
  const isImpersonating = useUserStore((state) => state.adminSession !== undefined);
  const impersonation = useStartImpersonationMutation();

  const isAvailable =
    canAccess(ACCESS_PERMISSION.IMPERSONATE_USERS) &&
    !isImpersonating &&
    user.id !== String(currentUserId) &&
    !user.roles.some((role) => role.slug === SUPER_ADMIN_SLUG);

  const start = (): void => {
    const isStaff = user.roles.some((role) => role.slug !== CUSTOMER_SLUG);

    impersonation.mutate(user, {
      onSuccess: () => navigate(isStaff ? "/admin" : "/"),
      onError: (error) => toast.error(getImpersonationErrorMessage(error)),
    });
  };

  return (
    <>
      {isAvailable && (
        <button
          type="button"
          className={styles.btnPrimary}
          disabled={impersonation.isPending}
          onClick={start}
        >
          {impersonation.isPending ? "Вхід…" : "Увійти як користувач"}
        </button>
      )}
    </>
  );
}
