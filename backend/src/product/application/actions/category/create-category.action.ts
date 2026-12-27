import {Inject, Injectable} from "@nestjs/common";
import {DataSource} from "typeorm";

import {STR_HELPER, type StrHelperInterface} from "@/common/application/ports/str-helper.interface";
import {CACHE_SERVICE, type CacheServiceInterface} from "@/common/domain/contracts/cache.service.interface";
import {Uuid} from "@/common/domain/value-objects/uuid.vo";
import {CATEGORY_TREE_CACHE_KEY} from "@/product/application/service/category-tree.cache";
import {CreateCategoryDto} from "@/product/application/dto/category/create-category.dto";
import {Category} from "@/product/domain/entities/category.entity";
import {CategoryAlreadyExistsException} from "@/product/domain/exceptions/category-already-exists.exception";
import {ParentCategoryNotExistException} from "@/product/domain/exceptions/parent-category-not-exist.exception";
import {
    BOOK_CATEGORY_REPOSITORY,
    type ICategoryRepository,
} from "@/product/domain/repositories/category.repository.interface";

/** Создаёт категорию: корневую или вложенную в другую. */
@Injectable()
export class CreateCategoryAction {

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

    public async handle(context: CreateCategoryDto): Promise<Category> {
        const slug = this.strHelper.slug(context.slug);

        if (await this.categoryRepository.findBySlug(slug)) {
            throw new CategoryAlreadyExistsException();
        }

        const category = new Category(context.title, slug);

        if (context.parentId) {
            const parent = await this.categoryRepository.findById(Uuid.fromString(context.parentId));

            if (!parent) {
                throw new ParentCategoryNotExistException();
            }

            category.moveTo(parent);
        }

        const saved = await this.dataSource.manager.save(category);
        await this.cacheService.del(CATEGORY_TREE_CACHE_KEY);

        return saved;
    }
}
