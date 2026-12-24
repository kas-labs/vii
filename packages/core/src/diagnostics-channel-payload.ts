import {
  isPlainObject,
  isSafeInteger,
  isSafeToken,
  MAX_KEY_LENGTH,
  readOwnData,
  readOwnKeys,
  RESERVED_NAMES,
} from "./diagnostics-channel-inspect.js";
import type { DiagnosticFieldSchema, FrozenEventSchema } from "./diagnostics-channel-schema.js";

export function validateChannelPayload(
  schema: FrozenEventSchema,
  payload: unknown,
): Readonly<Record<string, boolean | number | string>> | undefined {
  try {
    return validateChannelPayloadUnsafe(schema, payload);
  } catch {
    return undefined;
  }
}

function validateChannelPayloadUnsafe(
  schema: FrozenEventSchema,
  payload: unknown,
): Readonly<Record<string, boolean | number | string>> | undefined {
  if (!isPlainObject(payload)) {
    return undefined;
  }

  const keys = readOwnKeys(payload, 8);
  if (keys === undefined) {
    return undefined;
  }

  const accepted: Record<string, boolean | number | string> = {};
  const seen = new Set<string>();

  for (const key of keys) {
    if (!isSafeToken(key, MAX_KEY_LENGTH) || RESERVED_NAMES.has(key) || seen.has(key)) {
      return undefined;
    }
    seen.add(key);
    const field = schema.required.get(key) ?? schema.optional.get(key);
    if (field === undefined) {
      return undefined;
    }
    const value = readOwnData(payload, key);
    if (!matchesField(field, value)) {
      return undefined;
    }
    accepted[key] = value as boolean | number | string;
  }

  for (const key of schema.required.keys()) {
    if (!seen.has(key)) {
      return undefined;
    }
  }

  return Object.freeze(accepted);
}

function matchesField(field: DiagnosticFieldSchema, value: unknown): boolean {
  if (field.kind === "boolean") {
    return typeof value === "boolean";
  }
  if (field.kind === "count") {
    return isSafeInteger(value) && value >= field.min && value <= field.max;
  }
  return typeof value === "string" && field.values.includes(value);
}
