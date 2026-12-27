import {Inject, Injectable} from "@nestjs/common";

import {CACHE_SERVICE, type CacheServiceInterface} from "@/common/domain/contracts/cache.service.interface";
import {CATEGORY_TREE_CACHE_KEY} from "@/product/application/service/category-tree.cache";
import {CategoryHasBooksException} from "@/product/domain/exceptions/category-has-books.exception";
import {CategoryHasChildrenException} from "@/product/domain/exceptions/category-has-children.exception";
import {CategoryHasProductsException} from "@/product/domain/exceptions/category-has-products.exception";
import {CategoryNotExistException} from "@/product/domain/exceptions/category-not-exist.exception";
import {
    BOOK_CATEGORY_REPOSITORY,
    type ICategoryRepository,
} from "@/product/domain/repositories/category.repository.interface";
import {
    BOOK_REPOSITORY,
    type IBookRepository,
} from "@/product/domain/repositories/book.repository.interface";

/** Удаляет категорию, в которой нет ни книг, ни товаров, ни подкатегорий. */
@Injectable()
export class DeleteCategoryAction {

    constructor(
        @Inject(BOOK_CATEGORY_REPOSITORY)
        private readonly categoryRepository: ICategoryRepository,
        @Inject(BOOK_REPOSITORY)
        private readonly bookRepository: IBookRepository,
        @Inject(CACHE_SERVICE)
        private readonly cacheService: CacheServiceInterface,
    ) {
    }

    public async handle(slug: string): Promise<void> {
        const category = await this.categoryRepository.findBySlug(slug)

        if (!category) {
            throw new CategoryNotExistException()
        }

        // Внешний ключ стоит на RESTRICT: без этой проверки MySQL вернул бы
        // ошибку ограничения, и клиент получил бы 500 вместо осмысленной 400.
        if (await this.bookRepository.existsByCategory(category.id)) {
            throw new CategoryHasBooksException()
        }

        if (await this.categoryRepository.hasChildren(category.id)) {
            throw new CategoryHasChildrenException()
        }

        // Здесь внешний ключ стоит на CASCADE: без проверки товары молча потеряли бы категорию.
        if (await this.categoryRepository.hasProducts(category.id)) {
            throw new CategoryHasProductsException()
        }

        await this.categoryRepository.remove(category)
        await this.cacheService.del(CATEGORY_TREE_CACHE_KEY)
    }
}
