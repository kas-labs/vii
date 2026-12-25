import {
  isPlainObject,
  isSafeInteger,
  isSafeToken,
  MAX_KEY_LENGTH,
  readOwnData,
  readOwnKeys,
  RESERVED_NAMES,
} from "./diagnostics-channel-inspect.js";

export type DiagnosticCount = number;
export type DiagnosticEnumToken = string;

export type DiagnosticFieldSchema =
  | { readonly kind: "boolean" }
  | { readonly kind: "count"; readonly min: number; readonly max: number }
  | { readonly kind: "enum"; readonly values: readonly DiagnosticEnumToken[] };

export interface DiagnosticEventSchema {
  readonly required: Readonly<Record<string, DiagnosticFieldSchema>>;
  readonly optional?: Readonly<Record<string, DiagnosticFieldSchema>>;
}

export interface FrozenEventSchema {
  readonly required: ReadonlyMap<string, DiagnosticFieldSchema>;
  readonly optional: ReadonlyMap<string, DiagnosticFieldSchema>;
}

const MAX_EVENTS = 32;
const MAX_KEYS_PER_EVENT = 8;
const MAX_ENUM_MEMBERS = 16;
const MAX_EVENT_NAME_LENGTH = 64;
const MAX_ENUM_TOKEN_LENGTH = 64;
const MAX_TOTAL_FIELDS = 128;

const RESERVED_NAMESPACES = new Set([
  "state",
  "computed",
  "subscription",
  "batch",
  "scope",
  "resource",
  "error",
  "security",
]);

export function isReservedEventType(type: string): boolean {
  if (type === "security.event") {
    return true;
  }
  const separator = type.indexOf(".");
  const head = separator === -1 ? type : type.slice(0, separator);
  return RESERVED_NAMESPACES.has(head);
}

export function snapshotEventSchemas(
  events: unknown,
): ReadonlyMap<string, FrozenEventSchema> | undefined {
  try {
    return snapshotEventSchemasUnsafe(events);
  } catch {
    return undefined;
  }
}

function snapshotEventSchemasUnsafe(
  events: unknown,
): ReadonlyMap<string, FrozenEventSchema> | undefined {
  if (!isPlainObject(events)) {
    return undefined;
  }

  const eventNames = readOwnKeys(events, MAX_EVENTS);
  if (eventNames === undefined || eventNames.length === 0) {
    return undefined;
  }

  const snapshot = new Map<string, FrozenEventSchema>();
  let totalFields = 0;

  for (const eventName of eventNames) {
    if (!isSafeToken(eventName, MAX_EVENT_NAME_LENGTH) || RESERVED_NAMES.has(eventName)) {
      return undefined;
    }
    const frozen = snapshotOneEventSchema(readOwnData(events, eventName));
    if (frozen === undefined) {
      return undefined;
    }
    totalFields += frozen.required.size + frozen.optional.size;
    if (totalFields > MAX_TOTAL_FIELDS) {
      return undefined;
    }
    snapshot.set(eventName, frozen);
  }

  return snapshot;
}

function snapshotOneEventSchema(schema: unknown): FrozenEventSchema | undefined {
  if (!isPlainObject(schema)) {
    return undefined;
  }

  const required = snapshotFieldMap(readOwnData(schema, "required"));
  if (required === undefined) {
    return undefined;
  }

  const optionalValue = readOwnData(schema, "optional");
  const optional =
    optionalValue === undefined
      ? new Map<string, DiagnosticFieldSchema>()
      : snapshotFieldMap(optionalValue);
  if (optional === undefined) {
    return undefined;
  }

  if (required.size + optional.size > MAX_KEYS_PER_EVENT) {
    return undefined;
  }

  for (const key of required.keys()) {
    if (optional.has(key)) {
      return undefined;
    }
  }

  return { required, optional };
}

function snapshotFieldMap(value: unknown): Map<string, DiagnosticFieldSchema> | undefined {
  if (!isPlainObject(value)) {
    return undefined;
  }

  const keys = readOwnKeys(value, MAX_KEYS_PER_EVENT);
  if (keys === undefined) {
    return undefined;
  }

  const fields = new Map<string, DiagnosticFieldSchema>();
  for (const key of keys) {
    if (!isSafeToken(key, MAX_KEY_LENGTH) || RESERVED_NAMES.has(key)) {
      return undefined;
    }
    const field = snapshotFieldSchema(readOwnData(value, key));
    if (field === undefined) {
      return undefined;
    }
    fields.set(key, field);
  }
  return fields;
}

function snapshotFieldSchema(value: unknown): DiagnosticFieldSchema | undefined {
  if (!isPlainObject(value)) {
    return undefined;
  }

  const kind = readOwnData(value, "kind");
  if (kind === "boolean") {
    return Object.freeze({ kind: "boolean" });
  }
  if (kind === "count") {
    const min = readOwnData(value, "min");
    const max = readOwnData(value, "max");
    if (!isSafeInteger(min) || !isSafeInteger(max) || min > max) {
      return undefined;
    }
    return Object.freeze({ kind: "count", min, max });
  }
  if (kind === "enum") {
    const values = snapshotEnumValues(readOwnData(value, "values"));
    if (values === undefined) {
      return undefined;
    }
    return Object.freeze({ kind: "enum", values });
  }
  return undefined;
}

function snapshotEnumValues(value: unknown): readonly string[] | undefined {
  if (!Array.isArray(value)) {
    return undefined;
  }

  const length = readOwnData(value, "length");
  if (!isSafeInteger(length) || length < 1 || length > MAX_ENUM_MEMBERS) {
    return undefined;
  }

  const tokens: string[] = [];
  const seen = new Set<string>();
  for (let i = 0; i < length; i++) {
    const token = readOwnData(value, String(i));
    if (
      typeof token !== "string" ||
      !isSafeToken(token, MAX_ENUM_TOKEN_LENGTH) ||
      seen.has(token)
    ) {
      return undefined;
    }
    seen.add(token);
    tokens.push(token);
  }
  return Object.freeze(tokens);
}
