import {rm} from 'node:fs/promises';

import type {DataSource} from 'typeorm';

import {categoryIconFile, categorySeedId} from './category-seed.helpers';

/** Категорії попереднього сида (будівельний гіпермаркет). */
const LEGACY_CATEGORY_SLUGS: readonly string[] = [
    'kriplennia',
    'hryli-ta-barbekiu',
    'ohorozhi',
    'nasinnia-ta-dobryva',
    'sadova-tekhnika',
    'sadovyi-instrument',
    'sad-i-horod',
    'vikna',
    'dveri',
    'shpalery',
    'laminat-i-parket',
    'plytka',
    'ozdobliuvalni-materialy',
    'maliarnyi-instrument',
    'laky-ta-prosochennia',
    'fasadni-farby',
    'farby-dlia-stin-i-stel',
    'farby-ta-laky',
    'avtomaty-ta-shchytky',
    'osvitlennia',
    'rozetky-ta-vymykachi',
    'kabel-i-provid',
    'elektryka',
    'vodonahrivachi',
    'truby-ta-fitynhy',
    'vanny-ta-dushovi',
    'zmishuvachi',
    'santekhnika',
    'drabyny-ta-ryshtuvannia',
    'perforatory',
    'bolharky',
    'dryli-ta-shurupoverty',
    'elektroinstrument',
    'instrumenty',
    'pokrivlia',
    'uteplyuvachi',
    'hipsokarton-i-profil',
    'tsehla-ta-bloky',
    'sukhi-sumishi',
    'budivelni-materialy',
];

/**
 * Перевірка й видалення — один запит: `product_categories` видаляється каскадом,
 * і товар, доданий між двома запитами, мовчки втратив би категорію.
 */
const DELETE_UNUSED_CATEGORY = `
    DELETE category FROM categories category
    LEFT JOIN categories child ON child.parent_id = category.id
    LEFT JOIN product_categories link ON link.category_id = category.id
    LEFT JOIN books book ON book.category_id = category.id
    WHERE category.id = ? AND child.id IS NULL AND link.category_id IS NULL AND book.id IS NULL`;

/** Видаляє незайняті категорії та повертає slug тих, що лишилися. */
async function removeUnused(db: DataSource, slugs: readonly string[]): Promise<string[]> {
    const kept: string[] = [];

    for (const slug of slugs) {
        const id = categorySeedId(slug);
        await db.query(DELETE_UNUSED_CATEGORY, [id]);

        const remaining: readonly unknown[] = await db.query('SELECT id FROM categories WHERE id = ?', [id]);
        if (remaining.length > 0) {
            kept.push(slug);
            continue;
        }

        await rm(categoryIconFile(slug).absolutePath, {force: true});
    }

    return kept;
}

/**
 * Видаляє категорії старого сида; ті, що вже використовуються, лишає та виводить у консоль.
 * Дерево могли перебудувати в адмінці, тож порядок «діти, потім батьки» наперед невідомий:
 * проходи повторюються, доки вдається щось видалити.
 */
export async function removeLegacyCategories(db: DataSource): Promise<void> {
    let kept: readonly string[] = LEGACY_CATEGORY_SLUGS;
    let previousCount: number;

    do {
        previousCount = kept.length;
        kept = await removeUnused(db, kept);
    } while (kept.length > 0 && kept.length < previousCount);

    if (kept.length > 0) {
        console.warn(`Kept legacy categories that are still in use: ${kept.join(', ')}`);
    }
}
