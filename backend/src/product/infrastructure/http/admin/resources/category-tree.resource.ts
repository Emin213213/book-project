import { ApiProperty } from "@nestjs/swagger";

import type { CategoryTreeRow } from "@/product/domain/repositories/category.repository.interface";

/** Вузол дерева категорій: лише поля для навігації та вкладені вузли. */
export class CategoryTreeResource {
  @ApiProperty({ format: "uuid" })
  id: string;

  @ApiProperty()
  title: string;

  @ApiProperty()
  slug: string;

  @ApiProperty({
    description: "Parent category id, null for a root category",
    format: "uuid",
    nullable: true,
    type: "string",
  })
  parentId: string | null;

  @ApiProperty({
    description: "Nested subcategories, an empty array for a leaf.",
    isArray: true,
    type: () => CategoryTreeResource,
  })
  children: CategoryTreeResource[];

  /**
   * Збирає дерево з плоского списку за один прохід, без рекурсії.
   *
   * Порядок дітей у гілці повторює порядок рядків. Вузол, чийого батька немає
   * у списку, у відповідь не потрапляє: до нього не веде шлях від коренів.
   *
   * @param rows усі категорії
   * @returns кореневі вузли
   */
  static fromRows(rows: readonly CategoryTreeRow[]): CategoryTreeResource[] {
    const nodes = new Map<string, CategoryTreeResource>();

    for (const row of rows) {
      nodes.set(row.id, Object.assign(new CategoryTreeResource(), row, { children: [] }));
    }

    const roots: CategoryTreeResource[] = [];

    for (const node of nodes.values()) {
      const siblings = node.parentId === null ? roots : nodes.get(node.parentId)?.children;
      siblings?.push(node);
    }

    return roots;
  }
}
