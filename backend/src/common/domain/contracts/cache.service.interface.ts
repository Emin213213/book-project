export const CACHE_SERVICE = Symbol("CACHE_SERVICE");

export interface CacheServiceInterface {

    get: <T>(key: string) => Promise<T | undefined>

    set: <T>(key: string, value: T,ttl?:number) =>Promise<void>;

    del: (key: string) =>Promise<void>;

    clear: () => Promise<void>


}