import {createHash} from 'node:crypto';
import path from 'node:path';

interface CategoryIconFile {
    /** Шлях, що зберігається в базі. */
    readonly relativePath: string;
    readonly absolutePath: string;
}

/**
 * Id виводиться зі slug, а не з позиції в списку:
 * нова категорія в середині дерева не зсуває id інших.
 */
export const categorySeedId = (slug: string): string => {
    const hex = createHash('sha1').update(`category:${slug}`).digest('hex');
    return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-5${hex.slice(13, 16)}-8${hex.slice(17, 20)}-${hex.slice(20, 32)}`;
};

/** Файл іконки свій у кожної категорії: заміна іконки в адмінці не зачепить інші. */
export function categoryIconFile(slug: string): CategoryIconFile {
    const relativePath = path.posix.join('category', `${slug}.svg`);
    const uploadDir = process.env.UPLOAD_DIR ?? path.join(process.cwd(), 'storage');

    return {relativePath, absolutePath: path.join(uploadDir, 'category', relativePath)};
}
