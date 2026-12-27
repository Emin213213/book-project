import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import type { ReactElement } from "react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";

import { useUserStore } from "@/modules/user";

import { USERS_LIST_PATH } from "../config/adminNavigation";
import styles from "./ImpersonationBanner.module.css";

/** Напоминает, что админ работает под другим пользователем, и возвращает его обратно. */
export default function ImpersonationBanner(): ReactElement {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const name = useUserStore((state) => state.user?.name);
  const isImpersonating = useUserStore((state) => state.adminSession !== undefined);
  const logout = useUserStore((state) => state.logout);
  const [isStopping, setIsStopping] = useState(false);

  const stop = async (): Promise<void> => {
    setIsStopping(true);
    try {
      await logout();
    } catch {
      toast.error("Сервер не підтвердив вихід. Сесія користувача завершиться сама");
    } finally {
      setIsStopping(false);
      queryClient.clear();
      navigate(USERS_LIST_PATH);
    }
  };

  return (
    <>
      {isImpersonating && (
        <div className={styles.banner} role="status">
          <span>
            Ви увійшли як <strong>{name}</strong>
          </span>
          <button
            type="button"
            className={styles.button}
            disabled={isStopping}
            onClick={() => void stop()}
          >
            Повернутися в адмінку
          </button>
        </div>
      )}
    </>
  );
}
