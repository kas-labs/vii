import type { Diagnostics } from "./diagnostics.js";
import { getDiagnosticsRuntime, recordChannelEvent } from "./diagnostics.js";
import { validateChannelPayload } from "./diagnostics-channel-payload.js";
import {
  isReservedEventType,
  snapshotEventSchemas,
  type DiagnosticEventSchema,
} from "./diagnostics-channel-schema.js";

export type DiagnosticsProducerPackage = "@vii-labs/form";
export type DiagnosticsProducerNamespace = "form";

export type {
  DiagnosticCount,
  DiagnosticEnumToken,
  DiagnosticEventSchema,
  DiagnosticFieldSchema,
} from "./diagnostics-channel-schema.js";

export interface DiagnosticsChannelOptions {
  readonly package: DiagnosticsProducerPackage;
  readonly namespace: DiagnosticsProducerNamespace;
  readonly events: Readonly<Record<string, DiagnosticEventSchema>>;
}

export interface DiagnosticsChannel {
  readonly isActive: boolean;
  emit(eventName: string, payload: Readonly<Record<string, boolean | number | string>>): void;
}

const inactiveChannel: DiagnosticsChannel = Object.freeze({
  isActive: false,
  emit: () => undefined,
});

export function createDiagnosticsChannel(
  diagnostics: Diagnostics,
  options: DiagnosticsChannelOptions,
): DiagnosticsChannel {
  try {
    return bindChannel(diagnostics, options);
  } catch {
    return inactiveChannel;
  }
}

function bindChannel(
  diagnostics: Diagnostics,
  options: DiagnosticsChannelOptions,
): DiagnosticsChannel {
  const runtime = getDiagnosticsRuntime(diagnostics);
  if (runtime === undefined || runtime.mode === "off") {
    return inactiveChannel;
  }

  const producerPackage = readOption(options, "package");
  const namespace = readOption(options, "namespace");
  if (producerPackage !== "@vii-labs/form" || namespace !== "form") {
    return inactiveChannel;
  }

  const schemas = snapshotEventSchemas(readOption(options, "events"));
  if (schemas === undefined) {
    return inactiveChannel;
  }

  return {
    get isActive() {
      return runtime.mode !== "off";
    },
    emit: (eventName, payload) => {
      try {
        emitValidated(runtime, producerPackage, namespace, schemas, eventName, payload);
      } catch {
        // Channel emission is observational and must not enter caller control flow.
      }
    },
  };
}

function emitValidated(
  runtime: NonNullable<ReturnType<typeof getDiagnosticsRuntime>>,
  producerPackage: DiagnosticsProducerPackage,
  namespace: DiagnosticsProducerNamespace,
  schemas: NonNullable<ReturnType<typeof snapshotEventSchemas>>,
  eventName: string,
  payload: unknown,
): void {
  if (typeof eventName !== "string") {
    return;
  }
  const schema = schemas.get(eventName);
  if (schema === undefined) {
    return;
  }

  const type = `${namespace}.${eventName}`;
  if (isReservedEventType(type) || isReservedEventType(eventName)) {
    return;
  }

  const accepted = validateChannelPayload(schema, payload);
  if (accepted === undefined) {
    return;
  }

  recordChannelEvent(runtime, producerPackage, type, accepted);
}

function readOption(
  options: DiagnosticsChannelOptions,
  key: keyof DiagnosticsChannelOptions,
): unknown {
  if (options === null || typeof options !== "object") {
    return undefined;
  }
  const descriptor = Object.getOwnPropertyDescriptor(options, key);
  if (descriptor === undefined || descriptor.get !== undefined || descriptor.set !== undefined) {
    return undefined;
  }
  return descriptor.value;
}
