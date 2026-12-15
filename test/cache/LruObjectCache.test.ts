import { expectTypeOf } from 'expect-type';
import { describe, expect, it } from 'vitest';

import { LruObjectCache, createCachedSelector } from '../../src/index';
import testBasicBehavior from './test-utils/testBasicBehavior';
import testCacheSizeOptionValidation from './test-utils/testCacheSizeOptionValidation';
import testLruBehavior from './test-utils/testLruBehavior';
import testObjectCacheKeyBehavior from './test-utils/testObjectCacheKeyBehavior';
import testObjectCacheKeyEvictionBehavior from './test-utils/testObjectCacheKeyEvictionBehavior';

describe('LruObjectCache', () => {
  testBasicBehavior(() => new LruObjectCache({ cacheSize: 10 }));
  testLruBehavior(LruObjectCache);
  testCacheSizeOptionValidation(LruObjectCache);
  testObjectCacheKeyBehavior(() => new LruObjectCache({ cacheSize: 10 }));
  testObjectCacheKeyEvictionBehavior(LruObjectCache);

  describe.each([
    [1, '1'],
    ['1', 1],
  ])('equivalent object keys %s and %s', (first, alias) => {
    it('updates recency when an entry is read through its alias', () => {
      const cache = new LruObjectCache({ cacheSize: 2 });
      cache.set(first, 'one');
      cache.set('other', 'other');
      expect(cache.get(alias)).toBe('one');
      cache.set('new', 'new');

      expect(cache.get(first)).toBe('one');
      expect(cache.get('other')).toBeUndefined();
      expect(cache.get('new')).toBe('new');
    });
  });

  it('preserves least-recently-used eviction order after many cache hits', () => {
    const cache = new LruObjectCache({ cacheSize: 1024 });
    for (let index = 0; index < 1024; index += 1) cache.set(index, index);
    for (let index = 0; index < 1023; index += 1) {
      expect(cache.get(String(index))).toBe(index);
    }

    cache.set('new', 'new');

    expect(cache.get(1023)).toBeUndefined();
    expect(cache.get('1022')).toBe(1022);
    expect(cache.get('new')).toBe('new');
  });

  it('keeps eviction order when removing a missing key', () => {
    const cache = new LruObjectCache({ cacheSize: 2 });
    cache.set('first', 'first');
    cache.set('second', 'second');

    cache.remove('missing');
    cache.set('third', 'third');

    expect(cache.get('first')).toBeUndefined();
    expect(cache.get('second')).toBe('second');
    expect(cache.get('third')).toBe('third');
  });

  it('evicts in order after removing the most recently used item', () => {
    const cache = new LruObjectCache({ cacheSize: 2 });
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

  it('exposes expected types', () => {
    type State = { foo: string };
    const fooSelector = (state: State) => state.foo;
    const combinerSelector = (foo: string) => foo;

    // Accepts this cache object as an option
    createCachedSelector(
      fooSelector,
      combinerSelector,
    )({
      keySelector: fooSelector,
      cacheObject: new LruObjectCache({ cacheSize: 10 }),
    });

    expect(() => {
      // @ts-expect-error
      new LruObjectCache({});
    }).toThrow('Missing the required property "cacheSize".');

    // Exposes the interface
    const cacheObject = new LruObjectCache({ cacheSize: 10 });
    cacheObject.set('foo', () => {});
    cacheObject.set(1, () => {});
    // @ts-expect-error
    cacheObject.set({}, () => {});

    expectTypeOf(cacheObject.get('foo')).toEqualTypeOf<any>();
    expectTypeOf(cacheObject.get(2)).toEqualTypeOf<any>();

    cacheObject.remove('foo');
    cacheObject.remove(1);
    cacheObject.clear();

    cacheObject.isValidCacheKey(1);
  });
});
