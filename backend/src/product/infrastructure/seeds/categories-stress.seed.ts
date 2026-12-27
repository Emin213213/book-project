import {DataSource} from 'typeorm';
import dataSource from '../../../../data-source';
import {categorySeedId} from './category-seed.helpers';
import {forgetCategoryTreeCache, withSeedDataSource} from './seed.helpers';

/**
 * Нагрузочний сидер: велике дерево категорій для заміру `GET /admin/categories/tree`.
 * Не входить у `npm run seed`. Запуск: `npm run seed:categories:stress [-- 20000]`.
 */
const DEFAULT_COUNT = 20_000;
/** Глибина довгих ланцюжків; випадкове галуження може піти трохи глибше. */
const MAX_CHAIN_DEPTH = 30;
const BATCH_SIZE = 1_000;
const SLUG_PREFIX = 'stress-';
/** Фіксоване зерно: дерево однакове при кожному запуску, заміри можна порівнювати. */
const RANDOM_SEED = 20_000;

/** Частки форм дерева; решта (1%) — нові корені. */
const WIDE_SHARE = 0.4;
const RANDOM_SHARE = 0.4;
const CHAIN_SHARE = 0.19;
/** «Широкі» вузли чіпляються лише до верхніх рівнів. */
const WIDE_MAX_DEPTH = 2;

interface StressCategory {
    readonly id: string;
    readonly slug: string;
    readonly title: string;
    readonly parentIndex: number | undefined;
    readonly depth: number;
}

/** Mulberry32: маленький передбачуваний генератор випадкових чисел. */
function createRandom(seed: number): () => number {
    let state = seed;
    return () => {
        state = (state + 0x6d_2b_79_f5) | 0;
        let value = Math.imul(state ^ (state >>> 15), 1 | state);
        value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
        return ((value ^ (value >>> 14)) >>> 0) / 4_294_967_296;
    };
}

/** Стан генератора між вузлами: неглибокі вузли та вершина поточного ланцюжка. */
interface TreeShape {
    readonly shallow: number[];
    chainTip: number | undefined;
}

/** Обирає батька: широкі гілки, випадкове галуження, довгі ланцюжки або корінь. */
function pickParent(
    nodes: readonly StressCategory[],
    shape: TreeShape,
    random: () => number,
): number | undefined {
    const roll = random();
    const pickFrom = (indexes: readonly number[]): number => indexes[Math.floor(random() * indexes.length)];

    if (nodes.length === 0 || roll >= WIDE_SHARE + RANDOM_SHARE + CHAIN_SHARE) {
        return undefined;
    }

    if (roll < WIDE_SHARE) {
        return pickFrom(shape.shallow);
    }

    if (roll < WIDE_SHARE + RANDOM_SHARE) {
        return Math.floor(random() * nodes.length);
    }

    // Ланцюжок росте до MAX_CHAIN_DEPTH, потім починається заново від випадкового вузла.
    const tip = shape.chainTip;
    return tip !== undefined && nodes[tip].depth < MAX_CHAIN_DEPTH ? tip : pickFrom(shape.shallow);
}

/** Будує вузли так, що батько завжди стоїть раніше за дитину: цього вимагає `parent_id`. */
export function buildStressCategories(count: number, seed = RANDOM_SEED): StressCategory[] {
    const random = createRandom(seed);
    const nodes: StressCategory[] = [];
    const shape: TreeShape = {shallow: [], chainTip: undefined};

    for (let index = 0; index < count; index++) {
        const parentIndex = pickParent(nodes, shape, random);
        const depth = parentIndex === undefined ? 0 : nodes[parentIndex].depth + 1;
        const slug = `${SLUG_PREFIX}${index + 1}`;
        nodes.push({id: categorySeedId(slug), slug, title: `Стрес-тест ${index + 1}`, parentIndex, depth});

        if (depth <= WIDE_MAX_DEPTH) {
            shape.shallow.push(index);
        }
        const tip = shape.chainTip;
        if (tip === undefined || parentIndex === tip || nodes[tip].depth >= MAX_CHAIN_DEPTH) {
            shape.chainTip = index;
        }
    }

    return nodes;
}

/** Батьків спершу відв'язуємо: інакше видалення впирається у власний зовнішній ключ. */
async function removeStressCategories(db: DataSource): Promise<void> {
    await db.query('UPDATE categories SET parent_id = NULL WHERE slug LIKE ?', [`${SLUG_PREFIX}%`]);
    await db.query('DELETE FROM categories WHERE slug LIKE ?', [`${SLUG_PREFIX}%`]);
}

function describe(nodes: readonly StressCategory[]): string {
    const depths = new Map<number, number>();
    for (const node of nodes) {
        depths.set(node.depth, (depths.get(node.depth) ?? 0) + 1);
    }
    const maxDepth = Math.max(...depths.keys());
    const histogram = [...depths].sort(([a], [b]) => a - b).map(([depth, n]) => `${depth}:${n}`).join(' ');

    return `roots ${depths.get(0)}, max depth ${maxDepth}, by depth ${histogram}`;
}

export async function seedStressCategories(db: DataSource, count = DEFAULT_COUNT): Promise<void> {
    const nodes = buildStressCategories(count);

    await db.transaction(async (manager) => {
        await removeStressCategories(manager.connection);

        for (let start = 0; start < nodes.length; start += BATCH_SIZE) {
            const batch = nodes.slice(start, start + BATCH_SIZE);
            await manager.query(
                `INSERT INTO categories (id, title, slug, parent_id) VALUES ${batch.map(() => '(?, ?, ?, ?)').join(', ')}`,
                batch.flatMap((node) => [
                    node.id,
                    node.title,
                    node.slug,
                    node.parentIndex === undefined ? null : nodes[node.parentIndex].id,
                ]),
            );
        }
    });

    await forgetCategoryTreeCache();
    console.log(`Seeded ${nodes.length} stress categories: ${describe(nodes)}`);
}

if (require.main === module) {
    const count = Number(process.argv[2] ?? DEFAULT_COUNT);
    if (!Number.isInteger(count) || count < 1) {
        throw new Error(`Category count must be a positive integer, got "${process.argv[2]}"`);
    }

    void withSeedDataSource(dataSource, (db) => seedStressCategories(db, count)).catch((error) => {
        console.error(error);
        process.exitCode = 1;
    });
}
