import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryColumn,
  UpdateDateColumn,
} from "typeorm";

import { Uuid } from "@/common/domain/value-objects/uuid.vo";
import { DECIMAL_COLUMN } from "@/product/domain/entities/decimal-column";
import { Product } from "@/product/domain/entities/product.entity";

/** Вес и габариты варианта. Любое значение может быть неизвестно. */
export interface VariantDimensions {
  weight?: number;
  length?: number;
  width?: number;
  height?: number;
}

/** Данные, из которых собирается новый вариант товара. */
export interface ProductVariantProps {
  id?: Uuid;
  product: Product;
  sku: string;
  barcode?: string;
  unitId: Uuid;
  dimensions?: VariantDimensions;
  minimumOrderQuantity?: number;
  quantity?: number;
}

const DEFAULT_MINIMUM_ORDER_QUANTITY = 1;

/** `undefined` TypeORM при обновлении пропускает, поэтому для очистки поля нужен `null`. */
const optionalTextTransformer = {
  from: (value: string | null): string | undefined => value ?? undefined,
  to: (value: string | undefined): string | null => value ?? null,
};

/** Вариант товара, который можно заказать: со своим артикулом и габаритами. */
@Entity("product_variants")
export class ProductVariant {
  @PrimaryColumn({ length: 36, name: "id", type: "varchar" })
  private idValue: string;

  @ManyToOne(() => Product, "variantsValue", { nullable: false })
  @JoinColumn({ name: "product_id" })
  private productValue?: Product;

  @Column({ name: "sku", unique: true })
  private skuValue: string;

  @Column({ name: "barcode", nullable: true, transformer: optionalTextTransformer, type: "varchar" })
  private barcodeValue?: string;

  /** Пока обычная колонка: сущности единицы измерения ещё нет. */
  @Column({ length: 36, name: "unit_id", type: "varchar" })
  private unitIdValue: string;

  @Column({ ...DECIMAL_COLUMN, name: "weight", nullable: true })
  private weightValue?: number;

  @Column({ ...DECIMAL_COLUMN, name: "length", nullable: true })
  private lengthValue?: number;

  @Column({ ...DECIMAL_COLUMN, name: "width", nullable: true })
  private widthValue?: number;

  @Column({ ...DECIMAL_COLUMN, name: "height", nullable: true })
  private heightValue?: number;

  @Column({
    ...DECIMAL_COLUMN,
    default: DEFAULT_MINIMUM_ORDER_QUANTITY,
    name: "minimum_order_quantity",
  })
  private minimumOrderQuantityValue: number;

  @Column({ ...DECIMAL_COLUMN, default: 0, name: "quantity" })
  private quantityValue: number;

  @Column({ ...DECIMAL_COLUMN, default: 0, name: "real_quantity" })
  private realQuantityValue: number;

  @CreateDateColumn({ name: "created_at" })
  private createdAtValue?: Date;

  @UpdateDateColumn({ name: "updated_at" })
  private updatedAtValue?: Date;

  /** Создаёт вариант товара. */
  static create(props: ProductVariantProps): ProductVariant {
    const variant = new ProductVariant();
    variant.idValue = (props.id ?? Uuid.generate()).toString();
    variant.productValue = props.product;
    variant.changeSku(props.sku);
    variant.changeBarcode(props.barcode);
    variant.changeUnit(props.unitId);
    variant.changeDimensions(props.dimensions ?? {});
    variant.changeMinimumOrderQuantity(
      props.minimumOrderQuantity ?? DEFAULT_MINIMUM_ORDER_QUANTITY,
    );
    variant.changeQuantity(props.quantity ?? 0);
    variant.changeRealQuantity(props.quantity ?? 0);

    return variant;
  }

  changeSku(sku: string): void {
    this.skuValue = sku;
  }

  changeBarcode(barcode?: string): void {
    this.barcodeValue = barcode;
  }

  changeUnit(unitId: Uuid): void {
    this.unitIdValue = unitId.toString();
  }

  /** Полностью заменяет вес и габариты: непереданные значения очищаются. */
  changeDimensions(dimensions: VariantDimensions): void {
    this.weightValue = dimensions.weight;
    this.lengthValue = dimensions.length;
    this.widthValue = dimensions.width;
    this.heightValue = dimensions.height;
  }

  changeMinimumOrderQuantity(quantity: number): void {
    this.minimumOrderQuantityValue = quantity;
  }

  changeQuantity(quantity: number): void {
    this.quantityValue = quantity;
  }

  changeRealQuantity(quantity: number): void {
    this.realQuantityValue = quantity;
  }

  get id(): Uuid {
    return Uuid.fromString(this.idValue);
  }

  /** `undefined`, если связь не была загружена через `relations`. */
  get product(): Product | undefined {
    return this.productValue;
  }

  get sku(): string {
    return this.skuValue;
  }

  get barcode(): string | undefined {
    return this.barcodeValue;
  }

  get unitId(): Uuid {
    return Uuid.fromString(this.unitIdValue);
  }

  get dimensions(): VariantDimensions {
    return {
      weight: this.weightValue,
      length: this.lengthValue,
      width: this.widthValue,
      height: this.heightValue,
    };
  }

  get minimumOrderQuantity(): number {
    return this.minimumOrderQuantityValue;
  }

  get quantity(): number {
    return this.quantityValue;
  }

  get realQuantity(): number {
    return this.realQuantityValue;
  }

  get createdAt(): Date | undefined {
    return ProductVariant.copyDate(this.createdAtValue);
  }

  get updatedAt(): Date | undefined {
    return ProductVariant.copyDate(this.updatedAtValue);
  }

  private static copyDate(value?: Date): Date | undefined {
    return value ? new Date(value) : undefined;
  }
}
