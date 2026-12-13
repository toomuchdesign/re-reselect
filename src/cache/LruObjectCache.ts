import type { ICacheObject, ObjectCacheKey } from './types';
import { isStringOrNumber } from './util/isStringOrNumber';
import { validateCacheSize } from './util/validateCacheSize';

interface CacheNode {
  readonly key: string;
  previous: CacheNode | null;
  next: CacheNode | null;
}

export class LruObjectCache implements ICacheObject {
  private _cache: Record<string, any> = Object.create(null);
  private _cacheNodes: Record<string, CacheNode> = Object.create(null);
  private _leastRecent: CacheNode | null = null;
  private _mostRecent: CacheNode | null = null;
  private _cacheCount = 0;
  private _cacheSize: number;

  constructor(options: { cacheSize: number }) {
    validateCacheSize(options?.cacheSize);
    this._cacheSize = options.cacheSize;
  }

  set(key: ObjectCacheKey, selectorFn: any): void {
    const normalizedKey = String(key);
    this._cache[normalizedKey] = selectorFn;
    const node = this._cacheNodes[normalizedKey];
    if (node === undefined) {
      const newNode: CacheNode = {
        key: normalizedKey,
        previous: null,
        next: null,
      };
      this._cacheNodes[normalizedKey] = newNode;
      this._append(newNode);
      this._cacheCount += 1;
    } else {
      this._moveToMostRecent(node);
    }

    if (this._cacheCount > this._cacheSize) {
      this.remove(this._leastRecent!.key);
    }
  }

  get(key: ObjectCacheKey): any {
    const normalizedKey = String(key);
    const node = this._cacheNodes[normalizedKey];
    if (node !== undefined) this._moveToMostRecent(node);
    return this._cache[normalizedKey];
  }

  remove(key: ObjectCacheKey): void {
    const normalizedKey = String(key);
    const node = this._cacheNodes[normalizedKey];
    if (node !== undefined) {
      this._unlink(node);
      delete this._cacheNodes[normalizedKey];
      this._cacheCount -= 1;
    }
    delete this._cache[normalizedKey];
  }

  clear(): void {
    this._cache = Object.create(null);
    this._cacheNodes = Object.create(null);
    this._leastRecent = null;
    this._mostRecent = null;
    this._cacheCount = 0;
  }

  isValidCacheKey(cacheKey: ObjectCacheKey): boolean {
    return isStringOrNumber(cacheKey);
  }

  private _moveToMostRecent(node: CacheNode): void {
    if (node === this._mostRecent) return;
    this._unlink(node);
    this._append(node);
  }

  private _append(node: CacheNode): void {
    node.previous = this._mostRecent;
    node.next = null;
    if (this._mostRecent === null) {
      this._leastRecent = node;
    } else {
      this._mostRecent.next = node;
    }
    this._mostRecent = node;
  }

  private _unlink(node: CacheNode): void {
    if (node.previous === null) {
      this._leastRecent = node.next;
    } else {
      node.previous.next = node.next;
    }
    if (node.next === null) {
      this._mostRecent = node.previous;
    } else {
      node.next.previous = node.previous;
    }
  }
}
