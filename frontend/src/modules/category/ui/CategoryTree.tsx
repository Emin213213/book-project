import { useState, type DragEvent, type ReactElement } from "react";

import Icon from "@/shared/ui/Icon.tsx";

import { flattenCategoryTree, type CategoryRow } from "../lib/flattenCategoryTree";
import type { CategoryNode } from "../model/category-node.types";
import styles from "./CategoryTree.module.css";

interface CategoryTreeProps {
  readonly tree: readonly CategoryNode[];
  readonly canEdit: boolean;
  readonly canDelete: boolean;
  /** Блокирует перетаскивание, пока сохраняется предыдущий перенос. */
  readonly isMoving: boolean;
  readonly onMove: (category: CategoryNode, parentId: string | null) => void;
  readonly onEdit: (category: CategoryNode) => void;
  readonly onDelete: (category: CategoryNode) => void;
}

const INDENT = 32;
const BASE_PADDING = 12;
const NEST_LINE_OFFSET = 28;
const ROOT_DROP_ID = "root";

/** Показывает ветки категорий и переносит их между узлами перетаскиванием. */
export default function CategoryTree({
  tree,
  canEdit,
  canDelete,
  isMoving,
  onMove,
  onEdit,
  onDelete,
}: CategoryTreeProps): ReactElement {
  const [dragged, setDragged] = useState<CategoryNode>();
  const [dropTargetId, setDropTargetId] = useState<string>();

  const rows = flattenCategoryTree(tree);
  const canDrag = canEdit && !isMoving;
  const canDropToRoot = dragged !== undefined && dragged.parentId !== null;

  const canDropInto = ({ category, ancestorIds }: CategoryRow): boolean =>
    dragged !== undefined &&
    dragged.id !== category.id &&
    dragged.parentId !== category.id &&
    !ancestorIds.includes(dragged.id);

  const handleDragStart = (event: DragEvent, category: CategoryNode): void => {
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", category.id);
    setDragged(category);
  };

  // Без preventDefault браузер считает место запретным и не вызовет drop.
  const handleDragOver = (event: DragEvent, targetId: string, isAllowed: boolean): void => {
    if (isAllowed) {
      event.preventDefault();
    }

    setDropTargetId(isAllowed ? targetId : undefined);
  };

  const resetDrag = (): void => {
    setDragged(undefined);
    setDropTargetId(undefined);
  };

  const handleDrop = (event: DragEvent, parentId: string | null, isAllowed: boolean): void => {
    event.preventDefault();

    if (dragged && isAllowed) {
      onMove(dragged, parentId);
    }

    resetDrag();
  };

  return (
    <div className={styles.tree} aria-busy={isMoving}>
      {rows.map((row) => (
        <div
          key={row.category.id}
          className={[
            styles.row,
            canDrag && styles.rowDraggable,
            dragged?.id === row.category.id && styles.rowDragged,
            dropTargetId === row.category.id && styles.rowDropTarget,
          ]
            .filter(Boolean)
            .join(" ")}
          style={{ paddingLeft: row.ancestorIds.length * INDENT + BASE_PADDING }}
          draggable={canDrag}
          onDragStart={(event) => handleDragStart(event, row.category)}
          onDragEnd={resetDrag}
          onDragOver={(event) => handleDragOver(event, row.category.id, canDropInto(row))}
          onDrop={(event) => handleDrop(event, row.category.id, canDropInto(row))}
        >
          {canEdit && (
            <div className={styles.dragHandle}>
              <Icon name="drag_indicator" />
            </div>
          )}

          {row.ancestorIds.length > 0 && (
            <>
              <div
                className={styles.nestLine}
                style={{ left: (row.ancestorIds.length - 1) * INDENT + NEST_LINE_OFFSET }}
              />
              <div className={styles.nestIcon}>
                <Icon name="subdirectory_arrow_right" />
              </div>
            </>
          )}

          <div className={styles.rowInfo}>
            <span className={styles.rowName}>{row.category.title}</span>
            <code className={styles.rowSlug}>{row.category.slug}</code>
          </div>

          <div className={styles.rowActions}>
            {canEdit && (
              <button
                type="button"
                className={styles.actionBtn}
                title="Редактировать"
                onClick={() => onEdit(row.category)}
              >
                <Icon name="edit" />
              </button>
            )}
            {canDelete && (
              <button
                type="button"
                className={`${styles.actionBtn} ${styles.actionBtnDanger}`}
                title="Удалить"
                onClick={() => onDelete(row.category)}
              >
                <Icon name="delete_outline" />
              </button>
            )}
          </div>
        </div>
      ))}

      {canEdit && rows.length > 0 && (
        <div
          className={`${styles.rootDrop} ${dropTargetId === ROOT_DROP_ID ? styles.rootDropActive : ""}`}
          onDragOver={(event) => handleDragOver(event, ROOT_DROP_ID, canDropToRoot)}
          onDrop={(event) => handleDrop(event, null, canDropToRoot)}
        >
          Перетащите сюда, чтобы сделать категорию корневой
        </div>
      )}

      {rows.length === 0 && <div className={styles.empty}>Нет категорий</div>}
    </div>
  );
}
