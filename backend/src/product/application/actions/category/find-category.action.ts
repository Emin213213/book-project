import {Inject, Injectable} from "@nestjs/common";

import {Category} from "@/product/domain/entities/category.entity";
import {CategoryNotExistException} from "@/product/domain/exceptions/category-not-exist.exception";
import {
    BOOK_CATEGORY_REPOSITORY,
    type ICategoryRepository,
} from "@/product/domain/repositories/category.repository.interface";

/** Возвращает одну категорию по slug. */
@Injectable()
export class FindCategoryAction {

    constructor(
        @Inject(BOOK_CATEGORY_REPOSITORY)
        private readonly categoryRepository: ICategoryRepository,
    ) {
    }

    public async handle(slug: string): Promise<Category> {
        const category = await this.categoryRepository.findBySlug(slug);

        if (!category) {
            throw new CategoryNotExistException();
        }

        return category;
    }
}
