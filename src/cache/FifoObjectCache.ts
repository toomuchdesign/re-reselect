import type { ICacheObject, ObjectCacheKey } from './types';
import { CacheNode, LinkedList } from './util/LinkedList';
import { isStringOrNumber } from './util/isStringOrNumber';
import { validateCacheSize } from './util/validateCacheSize';

export class FifoObjectCache implements ICacheObject {
  private _cache: Record<string, CacheNode> = Object.create(null);
  private _list = new LinkedList();
  private _cacheSize: number;

  constructor(options: { cacheSize: number }) {
    validateCacheSize(options?.cacheSize);
    this._cacheSize = options.cacheSize;
  }

  set(key: ObjectCacheKey, selectorFn: any): void {
    const normalizedKey = String(key);
    const node = this._cache[normalizedKey];
    if (node !== undefined) {
      node.value = selectorFn;
      return;
    }

    const newNode = new CacheNode(normalizedKey, selectorFn);
    this._cache[normalizedKey] = newNode;
    this._list.append(newNode);

    if (this._list.size > this._cacheSize) {
      this._delete(this._list.first);
    }
  }

  get(key: ObjectCacheKey): any {
    const node = this._cache[String(key)];
    if (node === undefined) return undefined;
    return node.value;
  }

  remove(key: ObjectCacheKey): void {
    const node = this._cache[String(key)];
    if (node !== undefined) {
      this._delete(node);
    }
  }

  clear(): void {
    this._cache = Object.create(null);
    this._list.clear();
  }

  isValidCacheKey(cacheKey: ObjectCacheKey): boolean {
    return isStringOrNumber(cacheKey);
  }

  private _delete(node: CacheNode): void {
    this._list.unlink(node);
    delete this._cache[node.key];
  }
}
