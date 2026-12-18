import type { ICacheObject, ObjectCacheKey } from './types';
import { CacheNode, LinkedList } from './util/LinkedList';
import { isStringOrNumber } from './util/isStringOrNumber';
import { validateCacheSize } from './util/validateCacheSize';

export class LruObjectCache implements ICacheObject {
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
    if (node === undefined) {
      const newNode = new CacheNode(normalizedKey, selectorFn);
      this._cache[normalizedKey] = newNode;
      this._list.append(newNode);
    } else {
      node.value = selectorFn;
      this._list.moveToEnd(node);
    }

    if (this._list.size > this._cacheSize) {
      this._delete(this._list.first);
    }
  }

  get(key: ObjectCacheKey): any {
    const normalizedKey = String(key);
    const node = this._cache[normalizedKey];
    if (node === undefined) return undefined;
    this._list.moveToEnd(node);
    return node.value;
  }

  remove(key: ObjectCacheKey): void {
    const normalizedKey = String(key);
    const node = this._cache[normalizedKey];
    if (node !== undefined) this._delete(node);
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
