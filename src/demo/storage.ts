const DEMO_STORAGE_PREFIX = "enpassant-demo:v1:";

type StorageDescriptor = Pick<PropertyDescriptor, "get" | "set" | "value" | "configurable">;

/**
 * Give the same-origin app its own storage namespace without changing the
 * upstream persistence calls. The host website's keys remain visible to the
 * host, while the demo only sees, clears, and enumerates its own entries.
 */
export function installDemoStorage(): () => void {
    const prototype = Storage.prototype;
    const original = {
        getItem: prototype.getItem,
        setItem: prototype.setItem,
        removeItem: prototype.removeItem,
        clear: prototype.clear,
        key: prototype.key,
        length: Object.getOwnPropertyDescriptor(prototype, "length") as StorageDescriptor,
    };

    const rawKeys = (storage: Storage): string[] => {
        const keys: string[] = [];
        const length = original.length.get?.call(storage) ?? 0;
        for (let index = 0; index < length; index += 1) {
            const key = original.key.call(storage, index);
            if (key?.startsWith(DEMO_STORAGE_PREFIX)) keys.push(key);
        }
        return keys;
    };

    prototype.getItem = function (key: string): string | null {
        return original.getItem.call(this, `${DEMO_STORAGE_PREFIX}${key}`);
    };
    prototype.setItem = function (key: string, value: string): void {
        original.setItem.call(this, `${DEMO_STORAGE_PREFIX}${key}`, value);
    };
    prototype.removeItem = function (key: string): void {
        original.removeItem.call(this, `${DEMO_STORAGE_PREFIX}${key}`);
    };
    prototype.clear = function (): void {
        for (const key of rawKeys(this)) original.removeItem.call(this, key);
    };
    prototype.key = function (index: number): string | null {
        return rawKeys(this)[index]?.slice(DEMO_STORAGE_PREFIX.length) ?? null;
    };
    Object.defineProperty(prototype, "length", {
        configurable: true,
        get(this: Storage) {
            return rawKeys(this).length;
        },
    });

    return () => {
        prototype.getItem = original.getItem;
        prototype.setItem = original.setItem;
        prototype.removeItem = original.removeItem;
        prototype.clear = original.clear;
        prototype.key = original.key;
        Object.defineProperty(prototype, "length", original.length);
    };
}
