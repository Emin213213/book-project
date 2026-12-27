import { useState, type FormEvent, type ReactElement } from "react";
import { toast } from "react-hot-toast";

import { ACCESS_PERMISSION, useAccess } from "@/modules/access";
import {
  CategoryTree,
  getCategoryErrorMessage,
  useCategoryTreeQuery,
  useCreateCategoryMutation,
  useDeleteCategoryMutation,
  useUpdateCategoryMutation,
} from "@/modules/category";
import type { CategoryNode } from "@/modules/category";
import AdminCard from "@/shared/ui/admin-card/AdminCard.tsx";
import AdminHeader from "@/shared/ui/admin-header/AdminHeader.tsx";
import EmptyState from "@/shared/ui/EmptyState.tsx";
import Icon from "@/shared/ui/Icon.tsx";
import Loader from "@/shared/ui/Loader.tsx";
import Modal from "@/shared/ui/Modal.tsx";

import styles from "./CategoriesPage.module.css";

/** Управляет деревом категорий: создание, изменение, перенос веток и удаление. */
export default function CategoriesPage(): ReactElement {
  const { canAccess } = useAccess();
  const canUpdate = canAccess(ACCESS_PERMISSION.UPDATE_CATEGORIES);

  const treeQuery = useCategoryTreeQuery();
  const createCategory = useCreateCategoryMutation();
  const updateCategory = useUpdateCategoryMutation();
  const deleteCategory = useDeleteCategoryMutation();

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");

  const [editing, setEditing] = useState<CategoryNode>();
  const [editTitle, setEditTitle] = useState("");
  const [editSlug, setEditSlug] = useState("");

  const showError = (error: Error): void => {
    toast.error(getCategoryErrorMessage(error));
  };

  const handleCreate = (event: FormEvent): void => {
    event.preventDefault();
    const newTitle = title.trim();

    if (!newTitle) {
      return;
    }

    createCategory.mutate(
      // Сервер сам превращает название в slug, в том числе кириллицу.
      { title: newTitle, slug: slug.trim() || newTitle },
      {
        onSuccess: () => {
          setTitle("");
          setSlug("");
        },
        onError: showError,
      },
    );
  };

  const openEdit = (category: CategoryNode): void => {
    setEditing(category);
    setEditTitle(category.title);
    setEditSlug(category.slug);
  };

  const closeEdit = (): void => setEditing(undefined);

  const handleSaveEdit = (event: FormEvent): void => {
    event.preventDefault();
    const newTitle = editTitle.trim();

    if (!editing || !newTitle) {
      return;
    }

    updateCategory.mutate(
      { slug: editing.slug, data: { title: newTitle, slug: editSlug.trim() || newTitle } },
      { onSuccess: closeEdit, onError: showError },
    );
  };

  const handleMove = (category: CategoryNode, parentId: string | null): void => {
    updateCategory.mutate({ slug: category.slug, data: { parentId } }, { onError: showError });
  };

  const handleDelete = (category: CategoryNode): void => {
    if (window.confirm(`Удалить категорию «${category.title}»?`)) {
      deleteCategory.mutate(category.slug, { onError: showError });
    }
  };

  return (
    <>
      <AdminHeader title="Категории" />

      {canAccess(ACCESS_PERMISSION.CREATE_CATEGORIES) && (
        <AdminCard title="Добавить категорию" icon="add_circle_outline">
          <form className={styles.inlineForm} onSubmit={handleCreate}>
            <div className={styles.inlineGroup}>
              <label className={styles.label} htmlFor="category-title">
                Название
              </label>
              <input
                id="category-title"
                className={styles.input}
                type="text"
                placeholder="Название категории..."
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                required
              />
            </div>
            <div className={styles.inlineGroup}>
              <label className={styles.label} htmlFor="category-slug">
                Slug
              </label>
              <input
                id="category-slug"
                className={styles.input}
                type="text"
                placeholder="action-adventure"
                value={slug}
                onChange={(event) => setSlug(event.target.value)}
              />
            </div>
            <button type="submit" className={styles.inlineBtn} disabled={createCategory.isPending}>
              <Icon name="add" />
              Добавить
            </button>
          </form>
        </AdminCard>
      )}

      <AdminCard title="Все категории" icon="list">
        {treeQuery.isPending && <Loader />}
        {treeQuery.isError && !treeQuery.data && (
          <>
            <EmptyState icon="error_outline" message="Не удалось загрузить категории" />
            <div className={styles.retry}>
              <button
                type="button"
                className={styles.btnGhost}
                onClick={() => void treeQuery.refetch()}
              >
                Повторить
              </button>
            </div>
          </>
        )}
        {treeQuery.data && (
          <CategoryTree
            tree={treeQuery.data}
            canEdit={canUpdate}
            canDelete={canAccess(ACCESS_PERMISSION.DELETE_CATEGORIES)}
            isMoving={updateCategory.isPending}
            onMove={handleMove}
            onEdit={openEdit}
            onDelete={handleDelete}
          />
        )}
      </AdminCard>

      {canUpdate && (
        <div className={styles.hint}>
          <Icon name="info" />
          Перетащите категорию на другую, чтобы вложить её. Подкатегории переедут вместе с ней.
        </div>
      )}

      <Modal
        isOpen={editing !== undefined && canUpdate}
        onClose={closeEdit}
        title="Редактировать категорию"
      >
        <form onSubmit={handleSaveEdit}>
          <div className={styles.modalGroup}>
            <label className={styles.label} htmlFor="edit-category-title">
              Название
            </label>
            <input
              id="edit-category-title"
              className={styles.input}
              type="text"
              value={editTitle}
              onChange={(event) => setEditTitle(event.target.value)}
              autoFocus
              required
            />
          </div>
          <div className={styles.modalGroup}>
            <label className={styles.label} htmlFor="edit-category-slug">
              Slug
            </label>
            <input
              id="edit-category-slug"
              className={styles.input}
              type="text"
              value={editSlug}
              onChange={(event) => setEditSlug(event.target.value)}
            />
          </div>
          <div className={styles.modalActions}>
            <button type="button" className={styles.btnGhost} onClick={closeEdit}>
              Отменить
            </button>
            <button type="submit" className={styles.inlineBtn} disabled={updateCategory.isPending}>
              <Icon name="save" />
              Сохранить
            </button>
          </div>
        </form>
      </Modal>
    </>
  );
}
