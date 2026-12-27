import { Column, CreateDateColumn, Entity, PrimaryColumn, UpdateDateColumn } from "typeorm";

import { Uuid } from "@/common/domain/value-objects/uuid.vo";

/** Бренд, которому принадлежат товары каталога. */
@Entity("brands")
export class Brand {
  @PrimaryColumn({ length: 36, name: "id", type: "varchar" })
  private idValue: string;

  @Column({ name: "title" })
  private titleValue: string;

  @Column({ name: "slug", unique: true })
  private slugValue: string;

  /** Пути к файлам; порядок в массиве — порядок показа. */
  @Column({ name: "images", type: "json" })
  private imagesValue: string[];

  @CreateDateColumn({ name: "created_at" })
  private createdAtValue?: Date;

  @UpdateDateColumn({ name: "updated_at" })
  private updatedAtValue?: Date;

  /** Создаёт бренд с новым идентификатором. */
  static create(title: string, slug: string, images: readonly string[] = []): Brand {
    const brand = new Brand();
    brand.idValue = Uuid.generate().toString();
    brand.rename(title);
    brand.changeSlug(slug);
    brand.changeImages(images);

    return brand;
  }

  rename(title: string): void {
    this.titleValue = title;
  }

  changeSlug(slug: string): void {
    this.slugValue = slug;
  }

  /** Полностью заменяет набор картинок бренда. */
  changeImages(images: readonly string[]): void {
    this.imagesValue = [...images];
  }

  get id(): Uuid {
    return Uuid.fromString(this.idValue);
  }

  get title(): string {
    return this.titleValue;
  }

  get slug(): string {
    return this.slugValue;
  }

  get images(): readonly string[] {
    return [...this.imagesValue];
  }

  get createdAt(): Date | undefined {
    return Brand.copyDate(this.createdAtValue);
  }

  get updatedAt(): Date | undefined {
    return Brand.copyDate(this.updatedAtValue);
  }

  private static copyDate(value?: Date): Date | undefined {
    return value ? new Date(value) : undefined;
  }
}
