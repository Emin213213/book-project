import type { ReactElement } from "react";

import type { AdminUser } from "@/modules/user/api/adminUserService";

import styles from "./RoleBadge.module.css";

/** Цвет бейджа для известных ролей; остальные получают нейтральный. */
const ROLE_BADGE_CLASS: Readonly<Record<string, string | undefined>> = {
  admin: styles.admin,
  moderator: styles.moderator,
  customer: styles.customer,
};

type RoleBadgesProps = {
  readonly roles: AdminUser["roles"];
};

/** Цветные бейджи ролей пользователя; без ролей — серый «Без ролей». */
export default function RoleBadges({ roles }: RoleBadgesProps): ReactElement {
  if (roles.length === 0) {
    return <span className={`${styles.badge} ${styles.none}`}>Без ролей</span>;
  }

  return (
    <span className={styles.list}>
      {roles.map((role) => (
        <span
          key={role.id}
          className={`${styles.badge} ${ROLE_BADGE_CLASS[role.slug] ?? styles.other}`}
        >
          {role.name}
        </span>
      ))}
    </span>
  );
}
