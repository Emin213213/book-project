import {Injectable} from "@nestjs/common";
import {DataSource, Repository, SelectQueryBuilder} from "typeorm";

import {Uuid} from "@/common/domain/value-objects/uuid.vo";
import {Category} from "@/product/domain/entities/category.entity";
import {Product} from "@/product/domain/entities/product.entity";
import {CategoryTreeRow, ICategoryRepository} from "@/product/domain/repositories/category.repository.interface";

@Injectable()
export class CategoryRepository extends Repository<Category> implements ICategoryRepository {

    constructor(
        private readonly dataSource: DataSource
    ) {
        super(Category, dataSource.createEntityManager())
    }

    public async findBySlug(slug: string): Promise<Category | null> {
        return this.createBaseQuery()
            .where("category.slug = :slug", {slug})
            .getOne();
    }

    public async findById(id: Uuid): Promise<Category | null> {
        return this.createBaseQuery()
            .where("category.idValue = :id", {id: id.value})
            .getOne();
    }

    /** Поднимается от `candidate` к корню: по запросу на уровень, деревья категорий неглубокие. */
    public async isSameOrDescendant(candidate: Category, ancestor: Category): Promise<boolean> {
        let current: Category | null | undefined = candidate;

        while (current) {
            if (current.id.equals(ancestor.id)) {
                return true;
            }

            current = current.parent && await this.findById(current.parent.id);
        }

        return false;
    }

    public async hasChildren(id: Uuid): Promise<boolean> {
        return this.createQueryBuilder("category")
            .where("category.parentValue = :id", {id: id.value})
            .getExists();
    }

    /** Учитывает и мягко удалённые товары: их связи с категорией остаются в базе. */
    public async hasProducts(id: Uuid): Promise<boolean> {
        return this.dataSource
            .getRepository(Product)
            .createQueryBuilder("product")
            .withDeleted()
            .innerJoin("product.categoriesValue", "category")
            .where("category.idValue = :id", {id: id.value})
            .getExists();
    }

    /**
     * Усі категорії одним запитом чистим SQL, у порядку показу всередині гілки.
     *
     * Без моделей TypeORM: на 100 000 рядків гідрація сутностей і JOIN батька
     * коштують у рази більше, ніж сам запит.
     */
    public async findTreeRows(): Promise<CategoryTreeRow[]> {
        const rows: { id: string; parent_id: string | null; title: string; slug: string }[] =
            await this.dataSource.query(
                "SELECT id, parent_id, title, slug FROM categories ORDER BY title, id",
            );

        return rows.map((row) => ({
            id: row.id,
            parentId: row.parent_id,
            title: row.title,
            slug: row.slug,
        }));
    }

    /** Родитель подгружается сразу: он нужен и в ответе API, и при проверке вложенности. */
    public createBaseQuery(): SelectQueryBuilder<Category> {
        return this.createQueryBuilder("category")
            .leftJoinAndSelect("category.parentValue", "parent");
    }

}
