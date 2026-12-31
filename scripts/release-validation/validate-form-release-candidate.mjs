import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const SETUP_NODE_PLACEHOLDER = "XXXXX-XXXXX-XXXXX-XXXXX";
const CURRENT_FORM_VERSION = "0.1.0-experimental.2";
const scriptDirectory = path.dirname(fileURLToPath(import.meta.url));
const repositoryRoot = path.resolve(scriptDirectory, "../..");
const formManifestPath = path.join(repositoryRoot, "packages/form/package.json");
const formReadmePath = path.join(repositoryRoot, "packages/form/README.md");
const formChangelogPath = path.join(repositoryRoot, "packages/form/CHANGELOG.md");
const readinessPath = path.join(repositoryRoot, "docs/release/FORM_PUBLICATION_READINESS.md");
const releaseGatePath = path.join(repositoryRoot, "docs/release/FORM_RELEASE_GATE.md");
const publishWorkflowPath = path.join(repositoryRoot, ".github/workflows/publish-form.yml");
const workflowsDirectory = path.join(repositoryRoot, ".github/workflows");

const formManifest = JSON.parse(await readFile(formManifestPath, "utf8"));
const formReadme = await readFile(formReadmePath, "utf8");
const formChangelog = await readFile(formChangelogPath, "utf8");
const readiness = await readFile(readinessPath, "utf8");
const releaseGate = await readFile(releaseGatePath, "utf8");
const publishWorkflow = await readFile(publishWorkflowPath, "utf8");
const workflowNames = await readdir(workflowsDirectory);

assert.equal(formManifest.name, "@vii-labs/form");
assert.equal(formManifest.version, CURRENT_FORM_VERSION);
assert.notEqual(formManifest.private, true);
assert.deepEqual(formManifest.publishConfig, { access: "public", tag: "next" });
assert.equal(formManifest.peerDependencies?.["@vii-labs/core"], ">=0.1.0-experimental.3");
assert.deepEqual(formManifest.files, ["CHANGELOG.md", "dist", "README.md", "package.json"]);
assert.match(formChangelog, /## 0\.1\.0-experimental\.2/);
assert.match(formReadme, /pnpm add @vii-labs\/form@next @vii-labs\/core@next/);
assert.match(formReadme, /@vii-labs\/core` \(`>=0\.1\.0-experimental\.3`\)/);
assert.match(readiness, /form-v0\.1\.0-experimental\.2/);
assert.match(readiness, /pnpm --filter @vii-labs\/form pack --pack-destination \.\/artifacts/);
assert.match(
  readiness,
  /npm publish \.\/artifacts\/vii-labs-form-0\.1\.0-experimental\.2\.tgz --access public --tag next/,
);
assert.match(readiness, /publish-form\.yml/);
assert.match(readiness, /stage publish only/);
assert.match(readiness, /`npm publish` unchecked/);
assert.match(releaseGate, /publish-form\.yml/);
assert.equal(
  workflowNames.includes("publish-form.yml"),
  true,
  "Form publish workflow must exist after the package exists",
);

assertFormPublishWorkflow(publishWorkflow, formManifest.version);
executeFormPublishGuards(publishWorkflow, formManifest.version);

const readmeWithoutExamples = formReadme.replace(/```[\s\S]*?```/g, "").replace(/`[^`]+`/g, "");
for (const forbiddenReadmeFragment of [
  "unpublished",
  "private",
  "on this branch",
  "this branch",
  "not published",
  "release candidate",
  "preview candidate",
  "](../",
]) {
  assert.equal(
    readmeWithoutExamples.toLowerCase().includes(forbiddenReadmeFragment),
    false,
    `Form README must not contain: ${forbiddenReadmeFragment}`,
  );
}

console.log("Form experimental release candidate configuration validated.");

function assertFormPublishWorkflow(workflow, version) {
  for (const requiredFragment of [
    "workflow_dispatch:",
    "environment: npm-publish",
    "startsWith(github.ref, 'refs/tags/form-v')",
    "id-token: write",
    "contents: read",
    "actions/checkout@11bd71901bbe5b1630ceea73d27597364c9af683",
    "pnpm/action-setup@fe02b34f77f8bc703788d5817da081398fad5dd2",
    "actions/setup-node@1d0ff469b7ec7b3cb9d8673fde0c81c44821de2a",
    "Verify Form tag and package version",
    "Verify confirm input",
    "Fail if the tag commit is not on main",
    "git merge-base --is-ancestor HEAD origin/main",
    "node-version: 22.23.4",
    "npm@11.15.0",
    "Reject token authentication",
    "Fail if the Form version already exists on npm",
    "pnpm install --frozen-lockfile",
    "pnpm validate",
    "pnpm release:form:check",
    "pnpm audit --prod",
    "gzip SHA-256",
    "uncompressed tar SHA-256",
    "npm stage publish",
    "--access public",
    "--tag next",
    "--provenance",
  ]) {
    assert.ok(
      workflow.includes(requiredFragment),
      `missing workflow fragment: ${requiredFragment}`,
    );
  }

  for (const forbiddenFragment of [
    "secrets.NPM_TOKEN",
    "secrets.NODE_AUTH_TOKEN",
    "NODE_AUTH_TOKEN: ${{",
    "NPM_TOKEN: ${{",
    "npm publish ",
    "--tag latest",
    version,
    `form-v${version}`,
    `publish-form-v${version}`,
  ]) {
    assert.equal(
      workflow.includes(forbiddenFragment),
      false,
      `forbidden workflow fragment: ${forbiddenFragment}`,
    );
  }

  assert.equal(workflow.includes("push:"), false, "Form publish workflow must be dispatch-only");
  assert.equal(
    workflow.includes("pull_request:"),
    false,
    "Form publish workflow must be dispatch-only",
  );
}

function executeFormPublishGuards(workflow, version) {
  const tokenGuardScript = extractRunScript(workflow, "Reject token authentication");
  assertShellGuard(tokenGuardScript, {}, 0, "unset token environment");
  assertShellGuard(
    tokenGuardScript,
    { NODE_AUTH_TOKEN: SETUP_NODE_PLACEHOLDER },
    0,
    "setup-node placeholder NODE_AUTH_TOKEN",
  );
  assertShellGuard(
    tokenGuardScript,
    { NODE_AUTH_TOKEN: "npm_realLookingTokenValue0001" },
    1,
    "real-looking NODE_AUTH_TOKEN",
  );
  assertShellGuard(tokenGuardScript, { NPM_TOKEN: "npm_anyTokenValue0001" }, 1, "NPM_TOKEN");
  assertShellGuard(
    tokenGuardScript,
    { NODE_AUTH_TOKEN: SETUP_NODE_PLACEHOLDER, NPM_TOKEN: "npm_anyTokenValue0001" },
    1,
    "placeholder NODE_AUTH_TOKEN with NPM_TOKEN",
  );

  const tagVersionScript = extractRunScript(workflow, "Verify Form tag and package version");
  const matchingTag = `refs/tags/form-v${version}`;
  assertShellGuard(
    tagVersionScript,
    { GITHUB_REF: matchingTag },
    0,
    "matching Form tag and version",
  );
  assertShellGuard(tagVersionScript, {}, 1, "missing GITHUB_REF");
  assertShellGuard(tagVersionScript, { GITHUB_REF: "refs/heads/main" }, 1, "branch ref");
  assertShellGuard(
    tagVersionScript,
    { GITHUB_REF: "refs/tags/v0.1.0-experimental.2" },
    1,
    "unprefixed Core-style tag",
  );
  assertShellGuard(
    tagVersionScript,
    { GITHUB_REF: `refs/tags/form-v${version}.mismatch` },
    1,
    "tag version that does not match package.json",
  );

  const confirmScript = extractRunScript(workflow, "Verify confirm input");
  const matchingConfirm = `publish-form-v${version}`;
  assertShellGuard(
    confirmScript,
    { GITHUB_REF: matchingTag, CONFIRM: matchingConfirm },
    0,
    "matching confirm input",
  );
  assertShellGuard(confirmScript, { GITHUB_REF: matchingTag }, 1, "missing confirm input");
  assertShellGuard(
    confirmScript,
    { GITHUB_REF: matchingTag, CONFIRM: `publish-v${version}` },
    1,
    "Core-style confirm input",
  );
  assertShellGuard(
    confirmScript,
    { GITHUB_REF: matchingTag, CONFIRM: "publish-form-v0.0.0" },
    1,
    "confirm input for a different version",
  );
}

function extractRunScript(workflow, stepName) {
  const escaped = stepName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = workflow.match(
    new RegExp(
      `- name: ${escaped}\\n(?:\\s+env:\\n(?:[ ]{10}.*\\n)+)?\\s+run: \\|\\n((?:[ ]{10}.*\\n)+)`,
    ),
  );
  assert.ok(match, `workflow must contain the ${stepName} shell script`);
  return match[1]
    .split("\n")
    .map((line) => line.replace(/^ {10}/, ""))
    .join("\n")
    .trim();
}

function assertShellGuard(script, extraEnv, expectedStatus, label) {
  const env = { ...process.env };
  delete env.NODE_AUTH_TOKEN;
  delete env.NPM_TOKEN;
  delete env.GITHUB_REF;
  delete env.CONFIRM;
  delete env.GITHUB_ENV;
  Object.assign(env, extraEnv);
  if (extraEnv.GITHUB_REF && !env.GITHUB_ENV) {
    env.GITHUB_ENV = "/dev/null";
  }
  const result = spawnSync("bash", ["-c", script], {
    cwd: repositoryRoot,
    encoding: "utf8",
    env,
  });
  assert.equal(
    result.status,
    expectedStatus,
    `${label}: expected exit ${expectedStatus}, got ${result.status}; stderr=${result.stderr}`,
  );
}
