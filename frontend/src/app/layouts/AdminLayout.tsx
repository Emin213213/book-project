import type { ReactElement } from "react";
import { Toaster } from "react-hot-toast";
import { Outlet } from "react-router-dom";

import { useAccess } from "@/modules/access";
import { ADMIN_NAVIGATION } from "../config/adminNavigation";
import AdminSidebar from "./AdminSidebar";
import styles from "./AdminLayout.module.css";
import ImpersonationBanner from "./ImpersonationBanner";

/** Проверяет доступ к пунктам меню и собирает административную часть приложения. */
export default function AdminLayout(): ReactElement {
  const { canAccess } = useAccess();
  const visibleItems = ADMIN_NAVIGATION.filter(
    (item) => item.permission === undefined || canAccess(item.permission),
  );

  return (
    <div className={styles.adminBody}>
      <Toaster position="top-right" />
      <AdminSidebar items={visibleItems} />
      <main className={styles.adminMain}>
        <Outlet />
      </main>
      <ImpersonationBanner />
    </div>
  );
}
