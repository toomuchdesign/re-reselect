export class CacheNode {
  previous: CacheNode = this;
  next: CacheNode = this;

  constructor(
    readonly key: string,
    public value: any,
  ) {}
}

/**
 * Circular doubly linked list around a sentinel node, so no link is ever null.
 * `first` is the oldest node and `append` adds the most recent one. On an empty
 * list `first` returns the sentinel, so check `size` first.
 */
export class LinkedList {
  private readonly _root = new CacheNode('', undefined);
  private _size = 0;

  get size(): number {
    return this._size;
  }

  get first(): CacheNode {
    return this._root.next;
  }

  append(node: CacheNode): void {
    node.previous = this._root.previous;
    node.next = this._root;
    this._root.previous.next = node;
    this._root.previous = node;
    this._size += 1;
  }

  moveToEnd(node: CacheNode): void {
    const root = this._root;
    if (node === root.previous) return;
    node.previous.next = node.next;
    node.next.previous = node.previous;
    node.previous = root.previous;
    node.next = root;
    root.previous.next = node;
    root.previous = node;
  }

  unlink(node: CacheNode): void {
    node.previous.next = node.next;
    node.next.previous = node.previous;
    // Detached nodes must not keep their former neighbors alive until GC.
    node.previous = node.next = node;
    this._size -= 1;
  }

  clear(): void {
    this._root.next = this._root.previous = this._root;
    this._size = 0;
  }
}
