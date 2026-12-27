import type { CategoryNode } from "../model/category-node.types";

/** Строка дерева: сам узел и путь к нему от корня. */
export interface CategoryRow {
  readonly category: CategoryNode;
  readonly ancestorIds: readonly string[];
}

/** Рекурсивно обходит ветки и раскладывает их в строки в порядке показа. */
export function flattenCategoryTree(
  nodes: readonly CategoryNode[],
  ancestorIds: readonly string[] = [],
): CategoryRow[] {
  return nodes.flatMap((category) => [
    { category, ancestorIds },
    ...flattenCategoryTree(category.children, [...ancestorIds, category.id]),
  ]);
}
