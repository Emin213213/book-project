import type { SelectQueryBuilder } from "typeorm";

import type { Category } from "@/product/domain/entities/category.entity";
import type { Uuid } from "@/common/domain/value-objects/uuid.vo";

/** Категорія для дерева: лише поля навігації, без сутності TypeORM. */
export interface CategoryTreeRow {
    readonly id: string;
    readonly parentId: string | null;
    readonly title: string;
    readonly slug: string;
}

export const BOOK_CATEGORY_REPOSITORY = Symbol('BOOK_CATEGORY_REPOSITORY');

/** Описывает операции хранения, необходимые для категорий. */
export interface ICategoryRepository {
    findBySlug(slug: string): Promise<Category | null>;
    findById(id: Uuid): Promise<Category | null>;
    isSameOrDescendant(candidate: Category, ancestor: Category): Promise<boolean>;
    hasChildren(id: Uuid): Promise<boolean>;
    hasProducts(id: Uuid): Promise<boolean>;
    findTreeRows(): Promise<CategoryTreeRow[]>;
    createBaseQuery(): SelectQueryBuilder<Category>;
    remove(category: Category): Promise<Category>;
}
