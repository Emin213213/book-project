import {createKeyv} from '@keyv/redis';
import {DataSource} from 'typeorm';

import {CATEGORY_TREE_CACHE_KEY} from '@/product/application/service/category-tree.cache';

/** Сидери пишуть у базу в обхід застосунку, тож кеш дерева скидають самі, як `CacheService`. */
export async function forgetCategoryTreeCache(): Promise<void> {
    const store = createKeyv(process.env.REDIS_URL ?? 'redis://localhost:6379');
    try {
        await store.delete(CATEGORY_TREE_CACHE_KEY);
    } finally {
        await store.disconnect();
    }
}

export async function withSeedDataSource(
    dataSource: DataSource,
    seed: (dataSource: DataSource) => Promise<void>,
): Promise<void> {
    const ownsConnection = !dataSource.isInitialized;

    if (ownsConnection) {
        await dataSource.initialize();
    }

    try {
        await seed(dataSource);
    } finally {
        if (ownsConnection) {
            await dataSource.destroy();
        }
    }
}
