import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  JoinColumn,
  JoinTable,
  ManyToMany,
  ManyToOne,
  OneToMany,
  PrimaryColumn,
  UpdateDateColumn,
} from "typeorm";

import { Uuid } from "@/common/domain/value-objects/uuid.vo";
import { Brand } from "@/product/domain/entities/brand.entity";
import { Category } from "@/product/domain/entities/category.entity";
import { ProductVariant } from "@/product/domain/entities/product-variant.entity";
import { ProductStatus } from "@/product/domain/enum/product-status.enum";

/** Данные, из которых собирается новый товар. */
export interface ProductProps {
  id?: Uuid;
  brand: Brand;
  slug: string;
  categories: readonly Category[];
  images?: readonly string[];
}

/** Товар каталога. Удаляется мягко: строка остаётся в таблице с `deleted_at`. */
@Entity("products")
export class Product {
  /** Строка, а не `Uuid`: причина та же, что у `Book`, — join-таблица. */
  @PrimaryColumn({ length: 36, name: "id", type: "varchar" })
  private idValue: string;

  @ManyToOne(() => Brand, { nullable: false })
  @JoinColumn({ name: "brand_id" })
  private brandValue?: Brand;

  @Column({ name: "slug", unique: true })
  private slugValue: string;

  /** Пути к файлам; порядок в массиве — порядок показа. */
  @Column({ name: "images", type: "json" })
  private imagesValue: string[];

  @Column({
    default: ProductStatus.DRAFT,
    enum: ProductStatus,
    name: "status",
    type: "enum",
  })
  private statusValue: ProductStatus;

  @ManyToMany(() => Category)
  @JoinTable({
    name: "product_categories",
    joinColumn: { name: "product_id", referencedColumnName: "idValue" },
    inverseJoinColumn: { name: "category_id", referencedColumnName: "idValue" },
  })
  private categoriesValue: Category[];

  @OneToMany(() => ProductVariant, "productValue")
  private variantsValue?: ProductVariant[];

  @CreateDateColumn({ name: "created_at" })
  private createdAtValue?: Date;

  @UpdateDateColumn({ name: "updated_at" })
  private updatedAtValue?: Date;

  @DeleteDateColumn({ name: "deleted_at" })
  private deletedAtValue?: Date | null;

  /** Создаёт товар в статусе черновика. */
  static create(props: ProductProps): Product {
    const product = new Product();
    product.idValue = (props.id ?? Uuid.generate()).toString();
    product.statusValue = ProductStatus.DRAFT;
    product.changeBrand(props.brand);
    product.changeSlug(props.slug);
    product.changeCategories(props.categories);
    product.changeImages(props.images ?? []);

    return product;
  }

  changeBrand(brand: Brand): void {
    this.brandValue = brand;
  }

  changeSlug(slug: string): void {
    this.slugValue = slug;
  }

  /** Полностью заменяет набор категорий товара. */
  changeCategories(categories: readonly Category[]): void {
    this.categoriesValue = [...categories];
  }

  /** Полностью заменяет набор картинок товара. */
  changeImages(images: readonly string[]): void {
    this.imagesValue = [...images];
  }

  publish(): void {
    this.statusValue = ProductStatus.PUBLISHED;
  }

  archive(): void {
    this.statusValue = ProductStatus.ARCHIVED;
  }

  moveToDraft(): void {
    this.statusValue = ProductStatus.DRAFT;
  }

  get id(): Uuid {
    return Uuid.fromString(this.idValue);
  }

  /** `undefined`, если связь не была загружена через `relations`. */
  get brand(): Brand | undefined {
    return this.brandValue;
  }

  get slug(): string {
    return this.slugValue;
  }

  get status(): ProductStatus {
    return this.statusValue;
  }

  /** Пустой массив, если связь не была загружена через `relations`. */
  get categories(): readonly Category[] {
    return [...(this.categoriesValue ?? [])];
  }

  /** Пустой массив, если связь не была загружена через `relations`. */
  get variants(): readonly ProductVariant[] {
    return [...(this.variantsValue ?? [])];
  }

  get images(): readonly string[] {
    return [...this.imagesValue];
  }

  get createdAt(): Date | undefined {
    return Product.copyDate(this.createdAtValue);
  }

  get updatedAt(): Date | undefined {
    return Product.copyDate(this.updatedAtValue);
  }

  get deletedAt(): Date | undefined {
    return Product.copyDate(this.deletedAtValue);
  }

  /** TypeORM отдаёт пустую дату как `null`, наружу выходит только `undefined`. */
  private static copyDate(value?: Date | null): Date | undefined {
    return value ? new Date(value) : undefined;
  }
}
