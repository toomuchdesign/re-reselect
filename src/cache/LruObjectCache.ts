import type { ICacheObject, ObjectCacheKey } from './types';
import { isStringOrNumber } from './util/isStringOrNumber';
import { validateCacheSize } from './util/validateCacheSize';

interface CacheNode {
  key: string;
  value: any;
  previous: CacheNode;
  next: CacheNode;
}

function createCacheRoot(): CacheNode {
  const root = {} as CacheNode;
  root.key = '';
  root.value = undefined;
  root.previous = root;
  root.next = root;
  return root;
}

export class LruObjectCache implements ICacheObject {
  private _cache: Record<string, CacheNode> = Object.create(null);
  private _root: CacheNode = createCacheRoot();
  private _cacheCount = 0;
  private _cacheSize: number;

  constructor(options: { cacheSize: number }) {
    validateCacheSize(options?.cacheSize);
    this._cacheSize = options.cacheSize;
  }

  set(key: ObjectCacheKey, selectorFn: any): void {
    const normalizedKey = String(key);
    const node = this._cache[normalizedKey];
    if (node === undefined) {
      const newNode: CacheNode = {
        key: normalizedKey,
        value: selectorFn,
        previous: this._root,
        next: this._root,
      };
      this._cache[normalizedKey] = newNode;
      this._append(newNode);
      this._cacheCount += 1;
    } else {
      node.value = selectorFn;
      this._moveToMostRecent(node);
    }

    if (this._cacheCount > this._cacheSize) {
      this._delete(this._root.next);
    }
  }

  get(key: ObjectCacheKey): any {
    const normalizedKey = String(key);
    const node = this._cache[normalizedKey];
    if (node === undefined) return undefined;
    this._moveToMostRecent(node);
    return node.value;
  }

  remove(key: ObjectCacheKey): void {
    const normalizedKey = String(key);
    const node = this._cache[normalizedKey];
    if (node !== undefined) this._delete(node);
  }

  clear(): void {
    this._cache = Object.create(null);
    this._root = createCacheRoot();
    this._cacheCount = 0;
  }

  isValidCacheKey(cacheKey: ObjectCacheKey): boolean {
    return isStringOrNumber(cacheKey);
  }

  private _moveToMostRecent(node: CacheNode): void {
    if (node === this._root.previous) return;
    this._unlink(node);
    this._append(node);
  }

  private _append(node: CacheNode): void {
    node.previous = this._root.previous;
    node.next = this._root;
    this._root.previous.next = node;
    this._root.previous = node;
  }

  private _unlink(node: CacheNode): void {
    node.previous.next = node.next;
    node.next.previous = node.previous;
  }

  private _delete(node: CacheNode): void {
    this._unlink(node);
    delete this._cache[node.key];
    this._cacheCount -= 1;
  }
}
