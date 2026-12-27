/** Узел дерева категорий в том виде, в каком его отдаёт `GET /admin/categories/tree`. */
export interface CategoryNode {
  readonly id: string;
  readonly title: string;
  readonly slug: string;
  readonly parentId: string | null;
  readonly children: readonly CategoryNode[];
}

/** Категория без вложенных узлов: так отвечают создание и изменение. */
export type SavedCategory = Omit<CategoryNode, "children"> & {
  readonly createdAt: string;
  readonly updatedAt: string;
};

export interface CategoryInput {
  readonly title: string;
  readonly slug: string;
  /** `null` делает категорию корневой, отсутствие поля не меняет родителя. */
  readonly parentId?: string | null;
}
