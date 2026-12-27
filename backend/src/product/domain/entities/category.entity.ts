import {
    BeforeInsert,
    Column,
    CreateDateColumn,
    Entity,
    JoinColumn,
    ManyToOne,
    OneToMany,
    PrimaryColumn,
    UpdateDateColumn,
} from "typeorm";
import {Uuid} from "@/common/domain/value-objects/uuid.vo";

@Entity('categories')
export class Category {

    /** Строка, а не `Uuid`: причина та же, что у `Author`, — join-таблица. */
    @PrimaryColumn({type: 'varchar', length: 36, name: 'id'})
    private idValue: string;

    @Column()
    title: string;

    @Column()
    slug: string;

    /** Путь к файлу иконки. `null` в `to` нужен, чтобы `removeIcon` очищал колонку. */
    @Column({
        name: 'icon',
        nullable: true,
        transformer: {
            from: (value: string | null): string | undefined => value ?? undefined,
            to: (value: string | undefined): string | null => value ?? null,
        },
        type: 'varchar',
    })
    private iconValue?: string;

    /** `null` — корневая категория, `undefined` — связь не загружена. */
    @ManyToOne(() => Category, 'childrenValue', {nullable: true})
    @JoinColumn({name: 'parent_id'})
    private parentValue?: Category | null;

    @OneToMany(() => Category, 'parentValue')
    private childrenValue?: Category[];

    @CreateDateColumn({name: 'created_at'})
    created_at: Date;

    @UpdateDateColumn({name: 'updated_at'})
    updated_at: Date;


    @BeforeInsert()
    generateId() {
        if (!this.idValue) {
            this.idValue = Uuid.generate().toString();
        }
    }

    changeIcon(icon: string): void {
        this.iconValue = icon;
    }

    removeIcon(): void {
        this.iconValue = undefined;
    }

    /** Делает категорию подкатегорией. Циклы (A → B → A) не проверяет: это забота вызывающего кода. */
    moveTo(parent: Category): void {
        this.parentValue = parent;
    }

    /** Делает категорию корневой. `null`, потому что `undefined` TypeORM при обновлении пропускает. */
    makeRoot(): void {
        this.parentValue = null;
    }

    /** `undefined` и у корневой категории, и когда связь не загружена через `relations`. */
    get parent(): Category | undefined {
        return this.parentValue ?? undefined;
    }

    /** Пустой массив, если связь не была загружена через `relations`. */
    get children(): readonly Category[] {
        return [...(this.childrenValue ?? [])];
    }

    get icon(): string | undefined {
        return this.iconValue;
    }

    get id(): Uuid {
        return Uuid.fromString(this.idValue);
    }

    constructor(title: string, slug: string) {
        this.title = title;
        this.slug = slug;
    }

}