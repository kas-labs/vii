import { computed, state, type Computed, type Scope, type WritableState } from "@vii-labs/core";
import { deepCloneSnapshot } from "../core/snapshot.js";
import type { FormDiagnosticsEmitter } from "../diagnostics/runtime.js";
import type { FormNode } from "../core/tree-types.js";
import type { FieldIssue, ValidationTriggerMode } from "../validation/types.js";
import { collectArraySnapshots } from "./array-snapshot.js";
import { isAbortCancellation, parseSubmitActionResult } from "./result.js";
import { clearTreeServerIssues, routeServerIssuesToTree } from "./server-issues.js";
import type {
  DuplicateSubmitPolicy,
  FormSubmitResult,
  ServerIssue,
  SubmissionStatus,
  SubmitAction,
  SubmitOptions,
} from "./types.js";

/**
 * Host callbacks for submission coordinator interactions with the root form.
 */
export interface SubmissionHostCallbacks<TValues> {
  readonly isDisposed: () => boolean;
  readonly assertActive: () => void;
  readonly getValues: () => TValues;
  readonly validateTree: (
    trigger: ValidationTriggerMode,
  ) => Promise<readonly FieldIssue[]> | readonly FieldIssue[];
  readonly getIssues: () => readonly FieldIssue[];
  readonly isInvalid: () => boolean;
  readonly rootNode: () => FormNode;
  readonly getDiagnosticsEmitter?: () => FormDiagnosticsEmitter | undefined;
  readonly getTreeRevision?: () => number;
}

function emitterOf(host: SubmissionHostCallbacks<unknown>): FormDiagnosticsEmitter | undefined {
  return host.getDiagnosticsEmitter?.();
}

/**
 * Coordinates the Model A submission state machine, duplicate submission policies,
 * snapshotting, async submission cancellation, and server issue routing.
 */
export class SubmissionCoordinator<TValues> {
  private currentSubmissionRevision = 0;
  private activeAbortController: AbortController | null = null;
  readonly submissionStatusState: WritableState<SubmissionStatus>;
  readonly submitting: Computed<boolean>;
  readonly formServerIssuesState: WritableState<readonly ServerIssue[]>;

  constructor(
    scope: Scope,
    private readonly host: SubmissionHostCallbacks<TValues>,
  ) {
    this.submissionStatusState = state<SubmissionStatus>("idle");
    this.formServerIssuesState = state<readonly ServerIssue[]>([]);
    this.submitting = scope.run(() =>
      computed(() => {
        const s = this.submissionStatusState.get();
        return s === "validating" || s === "submitting";
      }),
    );
  }

  cancelSubmit(): void {
    const currentStatus = this.submissionStatusState.get();
    if (currentStatus === "validating" || currentStatus === "submitting") {
      if (this.activeAbortController) {
        this.activeAbortController.abort();
        this.activeAbortController = null;
      }
      const cancelledRevision = this.currentSubmissionRevision;
      this.currentSubmissionRevision++;
      this.submissionStatusState.set("cancelled");
      emitterOf(this.host)?.cancel(cancelledRevision);
    }
  }

  reset(): void {
    if (this.activeAbortController) {
      this.activeAbortController.abort();
      this.activeAbortController = null;
    }
    this.currentSubmissionRevision++;
    this.submissionStatusState.set("idle");
    this.formServerIssuesState.set([]);
    clearTreeServerIssues(this.host.rootNode());
  }

  dispose(): void {
    if (this.activeAbortController) {
      this.activeAbortController.abort();
      this.activeAbortController = null;
    }
    this.currentSubmissionRevision++;
  }

  async submit<TResult = void>(
    action?: SubmitAction<TValues, TResult>,
    options?: SubmitOptions,
  ): Promise<FormSubmitResult<TResult, FieldIssue>> {
    this.host.assertActive();

    const duplicatePolicy: DuplicateSubmitPolicy = options?.duplicatePolicy ?? "supersede";
    const currentStatus = this.submissionStatusState.get();

    if (currentStatus === "validating" || currentStatus === "submitting") {
      if (duplicatePolicy === "reject") {
        throw new Error("Submission is already in progress");
      }
      if (duplicatePolicy === "drop") {
        return { status: "cancelled" };
      }
      if (duplicatePolicy === "supersede") {
        if (this.activeAbortController) {
          this.activeAbortController.abort();
          this.activeAbortController = null;
        }
        emitterOf(this.host)?.cancel(this.currentSubmissionRevision);
      }
    }

    const revision = ++this.currentSubmissionRevision;
    const treeRevisionBeforeValidation = this.host.getTreeRevision?.() ?? 0;
    const ac = new AbortController();
    this.activeAbortController = ac;
    this.submissionStatusState.set("validating");

    const emitter = emitterOf(this.host);
    emitter?.start(revision);

    const root = this.host.rootNode();
    this.formServerIssuesState.set([]);
    clearTreeServerIssues(root);

    let valIssues: readonly FieldIssue[];
    try {
      const valResult = this.host.validateTree("submit");
      if (valResult !== null && typeof (valResult as Promise<unknown>).then === "function") {
        valIssues = await valResult;
      } else {
        valIssues = valResult as readonly FieldIssue[];
      }
    } catch (valErr) {
      if (
        revision === this.currentSubmissionRevision &&
        !ac.signal.aborted &&
        !this.host.isDisposed()
      ) {
        this.submissionStatusState.set("failed");
        if (this.activeAbortController === ac) {
          this.activeAbortController = null;
        }
        emitter?.fail("validation_error");
      }
      throw valErr;
    }

    const currentTreeRevision = this.host.getTreeRevision?.() ?? 0;
    if (
      treeRevisionBeforeValidation !== currentTreeRevision ||
      revision !== this.currentSubmissionRevision ||
      ac.signal.aborted ||
      this.host.isDisposed()
    ) {
      if (this.activeAbortController === ac) {
        this.activeAbortController.abort();
        this.activeAbortController = null;
      }
      this.submissionStatusState.set("cancelled");
      emitter?.cancel(revision);
      return { status: "cancelled" };
    }

    if (valIssues.length > 0 || this.host.isInvalid() || this.host.getIssues().length > 0) {
      this.submissionStatusState.set("idle");
      if (this.activeAbortController === ac) {
        this.activeAbortController = null;
      }
      emitter?.terminalEmit("submission.validation_blocked", {
        issueCount: this.host.getIssues().length,
      });
      return { status: "invalid", issues: this.host.getIssues() };
    }

    // Capture output and array identity snapshots coherently after validation gate passes
    let outputSnapshot: TValues;
    try {
      outputSnapshot = deepCloneSnapshot(this.host.getValues());
    } catch (outputErr) {
      if (this.activeAbortController === ac) {
        this.activeAbortController = null;
      }
      this.submissionStatusState.set("failed");
      emitter?.fail("snapshot_error");
      throw outputErr;
    }
    const arraySnapshots = collectArraySnapshots(root);

    this.submissionStatusState.set("submitting");
    emitter?.emit("submission.submitting", { revision });

    if (!action) {
      if (this.activeAbortController === ac) {
        this.activeAbortController = null;
      }
      this.submissionStatusState.set("succeeded");
      emitter?.terminalEmit("submission.succeeded", { revision });
      return { status: "succeeded", result: undefined as unknown as TResult };
    }

    try {
      const rawActionResult = await action(outputSnapshot, { signal: ac.signal });

      if (
        revision !== this.currentSubmissionRevision ||
        ac.signal.aborted ||
        this.host.isDisposed()
      ) {
        return { status: "cancelled" };
      }

      const parsedResult = parseSubmitActionResult<TResult>(rawActionResult);

      if (!parsedResult.ok) {
        const unmatched = routeServerIssuesToTree(
          root,
          parsedResult.sanitizedIssues,
          arraySnapshots,
        );
        this.formServerIssuesState.set(unmatched);
        this.submissionStatusState.set("failed");
        emitter?.fail("server_validation", parsedResult.sanitizedIssues.length);
        return { status: "server-invalid", issues: parsedResult.sanitizedIssues };
      }

      this.submissionStatusState.set("succeeded");
      emitter?.terminalEmit("submission.succeeded", { revision });
      return { status: "succeeded", result: parsedResult.result };
    } catch (actionErr: unknown) {
      if (revision !== this.currentSubmissionRevision || this.host.isDisposed()) {
        return { status: "cancelled" };
      }

      if (isAbortCancellation(actionErr, ac.signal)) {
        this.submissionStatusState.set("cancelled");
        emitter?.cancel(revision);
        return { status: "cancelled" };
      }

      this.submissionStatusState.set("failed");
      emitter?.fail("action_error");
      throw actionErr;
    } finally {
      if (this.activeAbortController === ac) {
        this.activeAbortController = null;
      }
    }
  }
}
