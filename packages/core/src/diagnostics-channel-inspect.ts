export const RESERVED_NAMES = new Set(["__proto__", "constructor", "prototype"]);
export const MAX_KEY_LENGTH = 32;

export function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (value === null || typeof value !== "object" || Array.isArray(value)) {
    return false;
  }
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

export function readOwnKeys(value: object, maxKeys?: number): string[] | undefined {
  const keys = Reflect.ownKeys(value);
  if (maxKeys !== undefined && keys.length > maxKeys) {
    return undefined;
  }
  const names: string[] = [];
  for (const key of keys) {
    if (typeof key !== "string") {
      return undefined;
    }
    names.push(key);
  }
  return names;
}

export function readOwnData(value: object, key: string): unknown {
  const descriptor = Object.getOwnPropertyDescriptor(value, key);
  if (descriptor === undefined) {
    return undefined;
  }
  if (descriptor.get !== undefined || descriptor.set !== undefined) {
    throw new TypeError("Accessor properties are not allowed");
  }
  return descriptor.value;
}

export function isSafeToken(value: string, maxLength: number): boolean {
  return value.length > 0 && value.length <= maxLength;
}

export function isSafeInteger(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value);
}
