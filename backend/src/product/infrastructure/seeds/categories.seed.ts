import {mkdir, writeFile} from 'node:fs/promises';
import path from 'node:path';

import {DataSource} from 'typeorm';
import dataSource from '../../../../data-source';
import {categoryIconFile, categorySeedId} from './category-seed.helpers';
import {CATEGORY_SEEDS} from './category-tree.data';
import type {CategorySeed} from './category-tree.data';
import {removeLegacyCategories} from './legacy-categories';
import {forgetCategoryTreeCache, withSeedDataSource} from './seed.helpers';

/**
 * Tabler Icons, MIT License: https://tabler.io/icons.
 * Версія зафіксована, щоб повторний запуск отримував ті самі файли.
 */
const ICON_URL = 'https://cdn.jsdelivr.net/npm/@tabler/icons@3.60.0/icons/outline/%s.svg';
const ICON_TIMEOUT_MS = 20_000;

/** Рядок для вставки: категорія разом з id батька та готовою іконкою. */
interface CategoryRow {
    readonly seed: CategorySeed;
    readonly parentId: string | null;
    readonly icon: string;
}

/** Обхід у глибину: батько завжди йде раніше за своїх дітей, як того вимагає `parent_id`. */
export function flattenCategorySeeds(
    seeds: readonly CategorySeed[],
    parent?: CategoryRow,
): CategoryRow[] {
    return seeds.flatMap((seed) => {
        const icon = seed.icon ?? parent?.icon;
        if (icon === undefined) {
            throw new Error(`Root category needs an icon: ${seed.slug}`);
        }

        const row: CategoryRow = {
            seed,
            parentId: parent ? categorySeedId(parent.seed.slug) : null,
            icon,
        };
        return [row, ...flattenCategorySeeds(seed.children ?? [], row)];
    });
}

async function downloadSvg(icon: string): Promise<string> {
    const url = ICON_URL.replace('%s', icon);
    const response = await fetch(url, {signal: AbortSignal.timeout(ICON_TIMEOUT_MS)});
    if (!response.ok) {
        throw new Error(`Icon download failed (${response.status}): ${url}`);
    }

    const svg = await response.text();
    if (!svg.includes('<svg')) {
        throw new Error(`Invalid icon returned: ${url}`);
    }
    return svg;
}

/** Кожну іконку завантажує один раз, хоч її мають десятки категорій. */
async function downloadIcons(rows: readonly CategoryRow[]): Promise<ReadonlyMap<string, string>> {
    const names = [...new Set(rows.map((row) => row.icon))];

    return new Map(
        await Promise.all(names.map(async (name) => [name, await downloadSvg(name)] as const)),
    );
}

async function saveIcon(slug: string, svg: string): Promise<string> {
    const {relativePath, absolutePath} = categoryIconFile(slug);
    await mkdir(path.dirname(absolutePath), {recursive: true});
    await writeFile(absolutePath, svg);

    return relativePath;
}

export async function seedCategories(db: DataSource): Promise<void> {
    const rows = flattenCategorySeeds(CATEGORY_SEEDS);
    const icons = await downloadIcons(rows);

    for (const {seed, parentId, icon: iconName} of rows) {
        const svg = icons.get(iconName);
        if (svg === undefined) {
            throw new Error(`Icon was not downloaded: ${iconName}`);
        }

        const icon = await saveIcon(seed.slug, svg);
        await db.query(
            `INSERT INTO categories (id, title, slug, icon, parent_id)
             VALUES (?, ?, ?, ?, ?)
             ON DUPLICATE KEY UPDATE title = VALUES(title), slug = VALUES(slug),
                icon = VALUES(icon), parent_id = VALUES(parent_id)`,
            [categorySeedId(seed.slug), seed.title, seed.slug, icon, parentId],
        );
    }

    await removeLegacyCategories(db);
    await forgetCategoryTreeCache();
    console.log(`Seeded ${rows.length} categories.`);
}

if (require.main === module) {
    void withSeedDataSource(dataSource, seedCategories).catch((error) => {
        console.error(error);
        process.exitCode = 1;
    });
}
