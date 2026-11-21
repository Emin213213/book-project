/** Действия серверного контракта доступа. */
export const ACCESS_ACTION = {
  VIEW: "view",
  CREATE: "create",
  UPDATE: "update",
  DELETE: "delete",
} as const;

/** Ресурсы, для которых интерфейс поддерживает проверку доступа. */
export const ACCESS_SUBJECT = {
  BOOKS: "books",
  AUTHORS: "authors",
  CATEGORIES: "categories",
  ROLES: "roles",
  PERMISSIONS: "permissions",
} as const;

/** Именованные разрешения: компоненты не зависят от строк серверного контракта. */
export const ACCESS_PERMISSION = {
  VIEW_BOOKS: { action: ACCESS_ACTION.VIEW, subject: ACCESS_SUBJECT.BOOKS },
  CREATE_BOOKS: { action: ACCESS_ACTION.CREATE, subject: ACCESS_SUBJECT.BOOKS },
  UPDATE_BOOKS: { action: ACCESS_ACTION.UPDATE, subject: ACCESS_SUBJECT.BOOKS },
  DELETE_BOOKS: { action: ACCESS_ACTION.DELETE, subject: ACCESS_SUBJECT.BOOKS },

  VIEW_AUTHORS: { action: ACCESS_ACTION.VIEW, subject: ACCESS_SUBJECT.AUTHORS },
  CREATE_AUTHORS: {
    action: ACCESS_ACTION.CREATE,
    subject: ACCESS_SUBJECT.AUTHORS,
  },
  UPDATE_AUTHORS: {
    action: ACCESS_ACTION.UPDATE,
    subject: ACCESS_SUBJECT.AUTHORS,
  },
  DELETE_AUTHORS: {
    action: ACCESS_ACTION.DELETE,
    subject: ACCESS_SUBJECT.AUTHORS,
  },

  VIEW_CATEGORIES: {
    action: ACCESS_ACTION.VIEW,
    subject: ACCESS_SUBJECT.CATEGORIES,
  },
  CREATE_CATEGORIES: {
    action: ACCESS_ACTION.CREATE,
    subject: ACCESS_SUBJECT.CATEGORIES,
  },
  UPDATE_CATEGORIES: {
    action: ACCESS_ACTION.UPDATE,
    subject: ACCESS_SUBJECT.CATEGORIES,
  },
  DELETE_CATEGORIES: {
    action: ACCESS_ACTION.DELETE,
    subject: ACCESS_SUBJECT.CATEGORIES,
  },

  VIEW_ROLES: { action: ACCESS_ACTION.VIEW, subject: ACCESS_SUBJECT.ROLES },
  CREATE_ROLES: { action: ACCESS_ACTION.CREATE, subject: ACCESS_SUBJECT.ROLES },
  UPDATE_ROLES: { action: ACCESS_ACTION.UPDATE, subject: ACCESS_SUBJECT.ROLES },
  DELETE_ROLES: { action: ACCESS_ACTION.DELETE, subject: ACCESS_SUBJECT.ROLES },

  VIEW_PERMISSIONS: {
    action: ACCESS_ACTION.VIEW,
    subject: ACCESS_SUBJECT.PERMISSIONS,
  },
  CREATE_PERMISSIONS: {
    action: ACCESS_ACTION.CREATE,
    subject: ACCESS_SUBJECT.PERMISSIONS,
  },
  UPDATE_PERMISSIONS: {
    action: ACCESS_ACTION.UPDATE,
    subject: ACCESS_SUBJECT.PERMISSIONS,
  },
  DELETE_PERMISSIONS: {
    action: ACCESS_ACTION.DELETE,
    subject: ACCESS_SUBJECT.PERMISSIONS,
  },
} as const;
