import { useState } from "react";
import type { ReactElement } from "react";
import { Link, useLocation } from "react-router-dom";

import { ACCESS_PERMISSION, useAccess } from "@/modules/access";
import { useUserStore } from "@/modules/user";
import type { ToggleUserRoleInput } from "@/modules/user/api/adminUserMutationOptions";
import type { AdminUser, UpdateAdminUser } from "@/modules/user/api/adminUserService";
import EmptyState from "@/shared/ui/EmptyState";
import Icon from "@/shared/ui/Icon";

import styles from "./UserDetailPage.module.css";
import UserProfileForm from "./UserProfileForm";
import UserProfileHeader from "./UserProfileHeader";
import UserRolePicker from "./UserRolePicker";
import UserSection from "./UserSection";
import UserSidebar from "./UserSidebar";
import { getEditRestriction } from "./userEditRestriction";

const USERS_LIST_PATH = "/admin/managers";


export default function UserDetailPage(): ReactElement {
  const location = useLocation();
  const access = useAccess();
  const currentUserId = useUserStore((state) => state.user?.id);


  const readUserFromState = (state: unknown): AdminUser | undefined => {
    if (typeof state !== "object" || state === null || !("user" in state)) {
      return undefined;
    }

    return state.user as AdminUser;
  };

  const [user, setUser] = useState(() => readUserFromState(location.state));

  const getDisplayName = (current: AdminUser): string => {
    const fullName = [current.firstName, current.lastName].filter(Boolean).join(" ").trim();
    return fullName || current.email;
  };

  const withToggledRole = (current: AdminUser, { role, checked }: ToggleUserRoleInput): AdminUser => {
    const otherRoles = current.roles.filter((existing) => existing.id !== role.id);

    return { ...current, roles: checked ? [...otherRoles, role] : otherRoles };
  };

  const applyChanges = (changes: UpdateAdminUser): void => {
    setUser((current) => current && { ...current, ...changes });
  };

  const applyRoleToggle = (input: ToggleUserRoleInput): void => {
    setUser((current) => current && withToggledRole(current, input));
  };

  const name = user ? getDisplayName(user) : "Користувач";
  const restriction =
    user &&
    getEditRestriction({
      user,
      currentUserId: currentUserId === undefined ? undefined : String(currentUserId),
      canUpdateUsers: access.canAccess(ACCESS_PERMISSION.UPDATE_USERS),
    });

  const readOnly = access.isPending || restriction !== undefined;

  return (
    <div className={styles.page}>
      <nav className={styles.breadcrumb} aria-label="Навігація">
        <Link to={USERS_LIST_PATH} className={styles.breadcrumbLink}>
          <Icon name="chevron_left" />
          Користувачі
        </Link>
        <span className={styles.breadcrumbSep} aria-hidden="true">/</span>
        <span className={styles.breadcrumbCurrent}>{name}</span>
      </nav>

      {!user && <EmptyState icon="person_off" message="Відкрийте користувача зі списку" />}

      {user && <UserProfileHeader user={user} name={name} />}

      {user && (
        <div className={styles.layout}>
          <div className={styles.main}>
            {!access.isPending && restriction && (
              <p className={styles.hint} role="note">
                {restriction}
              </p>
            )}

            <UserProfileForm user={user} readOnly={readOnly} onSaved={applyChanges} />

            <UserSection
              title="Роль і доступ"
              description="Ролі визначають, що користувач бачить в адмінці. Можна обрати кілька."
            >
              <UserRolePicker user={user} readOnly={readOnly} onRoleToggled={applyRoleToggle} />
            </UserSection>
          </div>

          <UserSidebar />
        </div>
      )}
    </div>
  );
}
