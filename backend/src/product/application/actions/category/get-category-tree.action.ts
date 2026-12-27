import {Inject, Injectable} from "@nestjs/common";

import {CACHE_SERVICE, type CacheServiceInterface} from "@/common/domain/contracts/cache.service.interface";
import {
    CATEGORY_TREE_CACHE_KEY,
    CATEGORY_TREE_CACHE_TTL_MS,
} from "@/product/application/service/category-tree.cache";

import {
    BOOK_CATEGORY_REPOSITORY,
    type CategoryTreeRow,
    type ICategoryRepository,
} from "@/product/domain/repositories/category.repository.interface";

/**
 * Повертає всі категорії плоским списком одним запитом.
 *
 * Без сторінок: якщо відрізати частину списку, у гілок зникли б батьки.
 * Результат живе в Redis, доки категорії не зміняться.
 * Вкладеність збирає `CategoryTreeResource`.
 */
@Injectable()
export class GetCategoryTreeAction {

    constructor(
        @Inject(BOOK_CATEGORY_REPOSITORY)
        private readonly categoryRepository: ICategoryRepository,
        @Inject(CACHE_SERVICE)
        private readonly cacheService: CacheServiceInterface,
    ) {
    }

    public async handle(): Promise<CategoryTreeRow[]> {
        // Рядком, а не масивом: власний серіалізатор Keyv на 100 000 об'єктів читає ~420 мс,
        // а готовий JSON разом з JSON.parse — ~115 мс.
        const cached = await this.cacheService.get<string>(CATEGORY_TREE_CACHE_KEY);

        if (cached) {
            // Рядок пишемо лише ми самі нижче, тож перевіряти кожен із 100 000 рядків не варто.
            return JSON.parse(cached) as CategoryTreeRow[];
        }

        const rows = await this.categoryRepository.findTreeRows();
        await this.cacheService.set(CATEGORY_TREE_CACHE_KEY, JSON.stringify(rows), CATEGORY_TREE_CACHE_TTL_MS);

        return rows;
    }
}
