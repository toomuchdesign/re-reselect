# Re-reselect cache objects

`re-reselect` cache makes use of the [strategy pattern][wiki-strategy-pattern] to provide custom interchangable caching implementations.

## Available cache objects

`re-reselect` ships with **6 ready-to-use cache object constructors**:

|                   name                    | accepted cacheKey |                 type                  |            storage             |
| :---------------------------------------: | :---------------: | :-----------------------------------: | :----------------------------: |
| [`FlatObjectCache`](./FlatObjectCache.ts) | `number` `string` |            flat unlimited             |           JS object            |
| [`FifoObjectCache`](./FifoObjectCache.ts) | `number` `string` | [first in first out][docs-fifo-cache] |           JS object            |
|  [`LruObjectCache`](./LruObjectCache.ts)  | `number` `string` | [least recently used][docs-lru-cache] |           JS object            |
|    [`FlatMapCache`](./FlatMapCache.ts)    |        any        |            flat unlimited             | [Map object][docs-mozilla-map] |
|    [`FifoMapCache`](./FifoMapCache.ts)    |        any        | [first in first out][docs-fifo-cache] | [Map object][docs-mozilla-map] |
|     [`LruMapCache`](./LruMapCache.ts)     |        any        | [least recently used][docs-lru-cache] | [Map object][docs-mozilla-map] |

<!-- prettier-ignore -->
```js
import {createCachedSelector, LruObjectCache, LruMapCache} from 're-reselect';

createCachedSelector(
  // ...
)({
  keySelector,
  cacheObject: new LruObjectCache({cacheSize: 5}),
  // or:
  // cacheObject: new LruMapCache({cacheSize: 5}),
});
```

## Which cache to pick

- **[\*]ObjectCache.** Use it when `keySelector` returns strings or numbers. `1` and `'1'` share the same entry, and any other key type is rejected with a console warning. `FlatObjectCache` is the default.
- **[\*]MapCache.** Use it when keys are objects or other non-primitive values, or when `1` and `'1'` must stay separate. Any key is accepted, including a new object on each call, so prefer a bounded cache (`FifoMapCache` or `LruMapCache`) unless the set of keys is known to be small.
- **Flat** caches never evict. Pick **FIFO** or **LRU** when the number of distinct keys can grow without limit. `FifoObjectCache` and `LruObjectCache` read, write and evict in constant time, so a larger `cacheSize` costs memory, not speed.

## Write your custom cache object

If none of the provided caching solutions fits your needs you can **write your own cache object!**

Implement the `ICacheObject` interface and pass an instance to `re-reselect` as `options.cacheObject`:

```ts
import type { ICacheObject } from 're-reselect';

class MyCustomCache implements ICacheObject {
  set(key: string, selectorFn: any): void {
    // ...
  }
  get(key: string): any {
    // ...
  }
  remove(key: string): void {
    // ...
  }
  clear(): void {
    // ...
  }
  // Optional: keys failing this check log a warning and make the selector return undefined
  isValidCacheKey(key: unknown): boolean {
    // ...
  }
}
```

`get` must return a falsy value on a miss. In JavaScript, any object with these methods works.

[docs-strategy-object]: https://sourcemaking.com/design_patterns/strategy
[wiki-strategy-pattern]: https://en.wikipedia.org/wiki/Strategy_pattern
[docs-fifo-cache]: https://en.wikipedia.org/wiki/Cache_replacement_policies#First_in_first_out_(FIFO)
[docs-lru-cache]: https://en.wikipedia.org/wiki/Cache_replacement_policies#Least_recently_used_(LRU)
[docs-mozilla-map]: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map
