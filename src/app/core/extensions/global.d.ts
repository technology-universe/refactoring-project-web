export {}; // this file needs to be a module

declare global {
  interface Array<T> {
    insert(this: T, index: number, item: T): void;
  }
}
