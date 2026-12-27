import {Inject, Injectable} from "@nestjs/common";
import {DataSource} from "typeorm";

import {STR_HELPER, type StrHelperInterface} from "@/common/application/ports/str-helper.interface";
import {CACHE_SERVICE, type CacheServiceInterface} from "@/common/domain/contracts/cache.service.interface";
import {Uuid} from "@/common/domain/value-objects/uuid.vo";
import {CATEGORY_TREE_CACHE_KEY} from "@/product/application/service/category-tree.cache";
import {UpdateCategoryDto} from "@/product/application/dto/category/update-category.dto";
import {Category} from "@/product/domain/entities/category.entity";
import {CategoryAlreadyExistsException} from "@/product/domain/exceptions/category-already-exists.exception";
import {CategoryCycleException} from "@/product/domain/exceptions/category-cycle.exception";
import {CategoryNotExistException} from "@/product/domain/exceptions/category-not-exist.exception";
import {ParentCategoryNotExistException} from "@/product/domain/exceptions/parent-category-not-exist.exception";
import {
    BOOK_CATEGORY_REPOSITORY,
    type ICategoryRepository,
} from "@/product/domain/repositories/category.repository.interface";

/** Меняет только переданные поля. `parentId: null` делает категорию корневой. */
@Injectable()
export class UpdateCategoryAction {

    constructor(
        @Inject(STR_HELPER)
        private readonly strHelper: StrHelperInterface,
        @Inject(BOOK_CATEGORY_REPOSITORY)
        private readonly categoryRepository: ICategoryRepository,
        private readonly dataSource: DataSource,
        @Inject(CACHE_SERVICE)
        private readonly cacheService: CacheServiceInterface,
    ) {
    }

    public async handle(context: UpdateCategoryDto, slug: string): Promise<Category> {
        const category = await this.categoryRepository.findBySlug(slug);

        if (!category) {
            throw new CategoryNotExistException();
        }

        if (context.title) {
            category.title = context.title;
        }

        if (context.slug) {
            const newSlug = this.strHelper.slug(context.slug);
            const sameSlugCategory = await this.categoryRepository.findBySlug(newSlug);

            // Свой же slug — не дубль: форма редактирования присылает все поля сразу.
            if (sameSlugCategory && !sameSlugCategory.id.equals(category.id)) {
                throw new CategoryAlreadyExistsException();
            }

            category.slug = newSlug;
        }

        if (context.parentId === null) {
            category.makeRoot();
        }

        if (context.parentId) {
            const parent = await this.categoryRepository.findById(Uuid.fromString(context.parentId));

            if (!parent) {
                throw new ParentCategoryNotExistException();
            }

            if (await this.categoryRepository.isSameOrDescendant(parent, category)) {
                throw new CategoryCycleException();
            }

            category.moveTo(parent);
        }

        const saved = await this.dataSource.manager.save(category);
        await this.cacheService.del(CATEGORY_TREE_CACHE_KEY);

        return saved;
    }
}
