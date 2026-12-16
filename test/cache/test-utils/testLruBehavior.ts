import { describe, expect, it } from 'vitest';

import type { ICacheObject } from '../../../src/';
import fillCacheWith from './fillCacheWith';

function testLruBehavior(
  CacheObject: new (options: { cacheSize: number }) => ICacheObject,
) {
  describe('LRU cache behavior', () => {
    it('ignores lookups of missing keys when evicting', () => {
      const cache = new CacheObject({ cacheSize: 2 });
      fillCacheWith(cache, [1, 2]);
      cache.get(3);
      cache.get(4);
      fillCacheWith(cache, [5, 6, 7]);

      expect(cache.get(5)).toBe(undefined);
      [6, 7].forEach((entry) => {
        expect(cache.get(entry)).toBe(entry);
      });
    });

    it('removes an item and update cache ordering when another is added', () => {
      const cache = new CacheObject({ cacheSize: 5 });
      const entries = [1, 2, 3, 4, 5];
      fillCacheWith(cache, entries);

      cache.remove(3);
      cache.set(6, 6);

      expect(cache.get(3)).toBe(undefined);
      [1, 2, 4, 5, 6].forEach((entry) => {
        expect(cache.get(entry)).toBe(entry);
      });
    });

    it('keeps eviction order when removing a missing key', () => {
      const cache = new CacheObject({ cacheSize: 2 });
      cache.set('first', 'first');
      cache.set('second', 'second');

      cache.remove('missing');
      cache.set('third', 'third');

      expect(cache.get('first')).toBeUndefined();
      expect(cache.get('second')).toBe('second');
      expect(cache.get('third')).toBe('third');
    });

    it('evicts in order after removing the most recently used item', () => {
      const cache = new CacheObject({ cacheSize: 2 });
      cache.set(1, 1);
      cache.set(2, 2);
      cache.remove(2);
      cache.set(3, 3);
      cache.set(4, 4);
      cache.set(5, 5);

      expect(cache.get(1)).toBeUndefined();
      expect(cache.get(3)).toBeUndefined();
      expect(cache.get(4)).toBe(4);
      expect(cache.get(5)).toBe(5);
    });

    it('evicts in recency order after several reads', () => {
      const cache = new CacheObject({ cacheSize: 3 });
      fillCacheWith(cache, [1, 2, 3]);
      cache.get(1);
      cache.get(2);
      fillCacheWith(cache, [4, 5]);

      [1, 3].forEach((entry) => {
        expect(cache.get(entry)).toBe(undefined);
      });
      [2, 4, 5].forEach((entry) => {
        expect(cache.get(entry)).toBe(entry);
      });
    });

    it('removes a recently read item', () => {
      const cache = new CacheObject({ cacheSize: 3 });
      fillCacheWith(cache, [1, 2, 3]);
      cache.get(1);
      cache.remove(1);
      fillCacheWith(cache, [4, 5, 6]);

      [1, 2, 3].forEach((entry) => {
        expect(cache.get(entry)).toBe(undefined);
      });
      [4, 5, 6].forEach((entry) => {
        expect(cache.get(entry)).toBe(entry);
      });
    });

    it('evicts the least recently used item after clearing', () => {
      const cache = new CacheObject({ cacheSize: 2 });
      fillCacheWith(cache, [1, 2]);
      cache.clear();
      fillCacheWith(cache, [3, 4]);
      cache.get(3);
      cache.set(5, 5);

      [1, 2, 4].forEach((entry) => {
        expect(cache.get(entry)).toBe(undefined);
      });
      [3, 5].forEach((entry) => {
        expect(cache.get(entry)).toBe(entry);
      });
    });

    it('limits cache queue by removing the least recently used item', () => {
      const cache = new CacheObject({ cacheSize: 5 });

      const entries = [0, 1, 2];
      const newEntries = [3, 4, 5];
      fillCacheWith(cache, entries);
      cache.get(0);
      fillCacheWith(cache, newEntries);

      expect(cache.get(0)).toBe(0);
      expect(cache.get(1)).toBe(undefined);
      expect(cache.get(2)).toBe(2);
      newEntries.forEach((entry) => {
        expect(cache.get(entry)).toBe(entry);
      });
    });
  });
}

export default testLruBehavior;
