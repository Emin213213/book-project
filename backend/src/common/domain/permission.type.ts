import type { PermissionType as BookPermission } from "@/product/domain/constants/permission";
import type { PermissionType as UserPermission } from "@/auth/domain/constants/permission";

/** Разрешения всех модулей приложения. */
export type PermissionType = BookPermission | UserPermission;
